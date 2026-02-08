"""
FastMCP server for Phase 3 chatbot task management.

This module implements an MCP server with tools for task CRUD operations:
- add_task: Create a new task
- list_tasks: Retrieve user's tasks
- complete_task: Mark a task as complete/incomplete
- delete_task: Delete a task
- update_task: Update task details
- mark_task_pending: Mark a task as pending
- Tag management tools (add_tag, list_tags, add_tag_to_task)

The server integrates with Kafka via EventPublisher for event-driven features.
"""

import os
from contextlib import asynccontextmanager
from dataclasses import dataclass
from datetime import datetime
from typing import Optional, List

from dotenv import load_dotenv
from mcp.server.fastmcp import Context, FastMCP
from sqlmodel import Session, create_engine, select, or_, case

from models import Task, TaskCategory, TaskPriority
from src.models import Tag, TaskTag
from src.events.publisher import get_event_publisher

# Load environment variables
load_dotenv()

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise ValueError("DATABASE_URL environment variable is not set")

# Create database engine
engine = create_engine(DATABASE_URL)


@dataclass
class AppContext:
    """Application context with database session."""
    engine: any


@asynccontextmanager
async def app_lifespan(server: FastMCP):
    """
    Lifespan context manager for MCP server.
    """
    yield AppContext(engine=engine)


# Initialize FastMCP server
mcp = FastMCP(
    "Todo Task Manager",
    stateless_http=True,
    json_response=True,
    lifespan=app_lifespan,
)


def get_session(ctx: Context) -> Session:
    """Get database session from context."""
    try:
        app_ctx = ctx.request_context.lifespan_context
        return Session(app_ctx.engine)
    except Exception as e:
        print(f"[ERROR] get_session: {str(e)}")
        raise


@mcp.tool()
def add_task(
    user_id: str,
    title: str,
    description: str = None,
    priority: str = "none",
    category: str = "other",
    due_date: str = None,
    is_recurring: bool = False,
    recurring_interval: str = None,
    reminder_at: str = None,
    tag_ids: List[int] = None,
    *,
    ctx: Context,
) -> dict:
    """Add a new task with Kafka event publishing."""
    session = get_session(ctx)
    publisher = get_event_publisher()
    try:
        priority_enum = TaskPriority(priority.lower())
        category_enum = TaskCategory(category.lower())

        task = Task(
            user_id=user_id,
            title=title[:200],
            description=description[:1000] if description else None,
            priority=priority_enum,
            category=category_enum,
            completed=False,
            due_date=datetime.fromisoformat(due_date.replace('Z', '+00:00')) if due_date else None,
            is_recurring=is_recurring,
            recurring_interval=recurring_interval,
            reminder_at=datetime.fromisoformat(reminder_at.replace('Z', '+00:00')) if reminder_at else None,
        )

        session.add(task)
        session.commit()
        session.refresh(task)

        if tag_ids:
            for tid in tag_ids:
                session.add(TaskTag(task_id=task.id, tag_id=tid))
            session.commit()

        # Publish events
        task_dict = task.model_dump()
        task_dict['priority'] = task_dict['priority'].value
        task_dict['category'] = task_dict['category'].value
        if task_dict['due_date']: task_dict['due_date'] = task_dict['due_date'].isoformat()
        if task_dict['reminder_at']: task_dict['reminder_at'] = task_dict['reminder_at'].isoformat()
        if task_dict['created_at']: task_dict['created_at'] = task_dict['created_at'].isoformat()
        if task_dict['updated_at']: task_dict['updated_at'] = task_dict['updated_at'].isoformat()

        publisher.publish_task_event("created", task_dict, user_id)
        if task.reminder_at:
            publisher.publish_reminder(task.id, task.title, task.due_date.isoformat() if task.due_date else None, 
                                     task.reminder_at.isoformat(), user_id)

        return task_dict
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()


@mcp.tool()
def list_tasks(
    user_id: str,
    status: str = "all",
    priority: str = None,
    category: str = None,
    search: str = None,
    sort_by: str = "created_at",
    order: str = "desc",
    *,
    ctx: Context,
) -> dict:
    """List tasks with filtering and sorting."""
    session = get_session(ctx)
    try:
        query = select(Task).where(Task.user_id == user_id)
        if status == "pending": query = query.where(Task.completed == False)
        elif status == "completed": query = query.where(Task.completed == True)

        if priority: query = query.where(Task.priority == TaskPriority(priority.lower()))
        if category: query = query.where(Task.category == TaskCategory(category.lower()))
        if search:
            query = query.where(or_(Task.title.ilike(f"%{search}%"), Task.description.ilike(f"%{search}%")))

        if sort_by == "priority":
            p_order = case((Task.priority == TaskPriority.HIGH, 1), (Task.priority == TaskPriority.MEDIUM, 2),
                           (Task.priority == TaskPriority.LOW, 3), (Task.priority == TaskPriority.NONE, 4), else_=5)
            query = query.order_by(p_order.asc() if order == "asc" else p_order.desc())
        else:
            attr = getattr(Task, sort_by, Task.created_at)
            query = query.order_by(attr.asc() if order == "asc" else attr.desc())

        tasks = session.exec(query).all()
        return {"count": len(tasks), "tasks": [t.model_dump() for t in tasks]}
    finally:
        session.close()


@mcp.tool()
def update_task(
    user_id: str,
    task_id: int,
    title: str = None,
    description: str = None,
    priority: str = None,
    category: str = None,
    due_date: str = None,
    completed: bool = None,
    is_recurring: bool = None,
    recurring_interval: str = None,
    reminder_at: str = None,
    tag_ids: List[int] = None,
    *,
    ctx: Context,
) -> dict:
    """Update task and publish events."""
    session = get_session(ctx)
    publisher = get_event_publisher()
    try:
        task = session.get(Task, task_id)
        if not task or task.user_id != user_id:
            return {"error": "Unauthorized or not found"}

        if title is not None: task.title = title
        if description is not None: task.description = description
        if priority: task.priority = TaskPriority(priority.lower())
        if category: task.category = TaskCategory(category.lower())
        if due_date is not None: task.due_date = datetime.fromisoformat(due_date.replace('Z', '+00:00')) if due_date else None
        if completed is not None: task.completed = completed
        if is_recurring is not None: task.is_recurring = is_recurring
        if recurring_interval is not None: task.recurring_interval = recurring_interval
        if reminder_at is not None: task.reminder_at = datetime.fromisoformat(reminder_at.replace('Z', '+00:00')) if reminder_at else None

        if tag_ids is not None:
            session.exec(select(TaskTag).where(TaskTag.task_id == task_id)).delete()
            for tid in tag_ids: session.add(TaskTag(task_id=task_id, tag_id=tid))

        task.updated_at = datetime.utcnow()
        session.add(task)
        session.commit()
        session.refresh(task)

        task_dict = task.model_dump()
        publisher.publish_task_event("updated", task_dict, user_id)
        if completed is True:
            publisher.publish_task_event("completed", task_dict, user_id)
        
        return task_dict
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()


@mcp.tool()
def complete_task(user_id: str, task_id: int, completed: bool = True, *, ctx: Context) -> dict:
    """Mark task complete and trigger recurring logic."""
    return update_task(user_id=user_id, task_id=task_id, completed=completed, ctx=ctx)


@mcp.tool()
def mark_task_pending(user_id: str, task_id: int, *, ctx: Context) -> dict:
    """Mark task as pending."""
    return update_task(user_id=user_id, task_id=task_id, completed=False, ctx=ctx)


@mcp.tool()
def delete_task(user_id: str, task_id: int, *, ctx: Context) -> dict:
    """Delete task and publish event."""
    session = get_session(ctx)
    publisher = get_event_publisher()
    try:
        task = session.get(Task, task_id)
        if not task or task.user_id != user_id:
            return {"error": "Unauthorized or not found"}
        
        task_data = task.model_dump()
        session.delete(task)
        session.commit()
        publisher.publish_task_event("deleted", task_data, user_id)
        return {"success": True}
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()


@mcp.tool()
def add_tag(user_id: str, name: str, color: str = "#3B82F6", *, ctx: Context) -> dict:
    """Create a new tag."""
    session = get_session(ctx)
    try:
        tag = Tag(user_id=user_id, name=name[:50], color=color)
        session.add(tag)
        session.commit()
        session.refresh(tag)
        return {"id": tag.id, "name": tag.name, "color": tag.color}
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()


@mcp.tool()
def add_tag_to_task(user_id: str, task_id: int, tag_id: int, *, ctx: Context) -> dict:
    """Add a tag to a task."""
    session = get_session(ctx)
    try:
        task = session.get(Task, task_id)
        if not task or task.user_id != user_id:
            return {"error": "Task not found or unauthorized"}
        
        tag = session.get(Tag, tag_id)
        if not tag or tag.user_id != user_id:
            return {"error": "Tag not found or unauthorized"}
        
        task_tag = TaskTag(task_id=task_id, tag_id=tag_id)
        session.add(task_tag)
        session.commit()
        return {"success": True}
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()


@mcp.tool()
def list_tags(user_id: str, *, ctx: Context) -> dict:
    """List all user tags."""
    session = get_session(ctx)
    try:
        tags = session.exec(select(Tag).where(Tag.user_id == user_id)).all()
        return {"tags": [{"id": t.id, "name": t.name, "color": t.color} for t in tags]}
    except Exception as e:
        return {"error": str(e)}
    finally:
        session.close()

"""Tag models for task organization."""

from datetime import datetime
from typing import Optional
from sqlmodel import Field, SQLModel


class Tag(SQLModel, table=True):
    """Tag for categorizing tasks."""
    
    __tablename__ = "tag"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(foreign_key="user.id", index=True)
    name: str = Field(max_length=50, index=True)
    color: Optional[str] = Field(default="#3B82F6", max_length=7)
    created_at: datetime = Field(default_factory=datetime.utcnow)


class TaskTag(SQLModel, table=True):
    """Many-to-many relationship between tasks and tags."""
    
    __tablename__ = "task_tag"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    task_id: int = Field(foreign_key="task.id", index=True)
    tag_id: int = Field(foreign_key="tag.id", index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)

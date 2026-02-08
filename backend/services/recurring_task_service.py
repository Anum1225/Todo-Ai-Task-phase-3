"""Recurring task consumer service."""

import json
import os
from datetime import datetime, timedelta
from kafka import KafkaConsumer
from sqlmodel import Session, create_engine
from dotenv import load_dotenv
from models import Task

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")

engine = create_engine(DATABASE_URL)


def calculate_next_due_date(current_due: datetime, interval: str) -> datetime:
    """Calculate next due date based on interval."""
    if interval == "daily":
        return current_due + timedelta(days=1)
    elif interval == "weekly":
        return current_due + timedelta(weeks=1)
    elif interval == "monthly":
        return current_due + timedelta(days=30)
    return current_due


def process_recurring_task(event: dict):
    """Process recurring task completion event."""
    if event["event_type"] != "completed":
        return
    
    task_data = event["task_data"]
    if not task_data.get("is_recurring"):
        return
    
    session = Session(engine)
    try:
        original_task = session.get(Task, task_data["id"])
        if not original_task or not original_task.is_recurring:
            return
        
        next_due = calculate_next_due_date(
            original_task.due_date or datetime.utcnow(),
            original_task.recurring_interval
        )
        
        new_task = Task(
            user_id=original_task.user_id,
            title=original_task.title,
            description=original_task.description,
            priority=original_task.priority,
            category=original_task.category,
            due_date=next_due,
            is_recurring=True,
            recurring_interval=original_task.recurring_interval,
            completed=False
        )
        
        session.add(new_task)
        session.commit()
        print(f"Created recurring task: {new_task.id}")
    finally:
        session.close()


def run_consumer():
    """Run Kafka consumer for recurring tasks."""
    import time
    print("Recurring task service starting...")
    while True:
        try:
            consumer = KafkaConsumer(
                "task-events",
                bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
                value_deserializer=lambda m: json.loads(m.decode('utf-8')),
                group_id="recurring-task-service",
                request_timeout_ms=5000,
                reconnect_backoff_ms=5000
            )
            print("Connected to Kafka. Processing events...")
            for message in consumer:
                try:
                    process_recurring_task(message.value)
                except Exception as e:
                    print(f"Error processing message: {e}")
        except Exception as e:
            print(f"Waiting for Kafka at {KAFKA_BOOTSTRAP_SERVERS}... ({e})")
            time.sleep(10)


if __name__ == "__main__":
    run_consumer()

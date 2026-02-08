"""Notification service using Dapr Jobs API."""

import json
import os
from datetime import datetime
from kafka import KafkaConsumer
import httpx
from dotenv import load_dotenv

load_dotenv()

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
DAPR_HTTP_PORT = os.getenv("DAPR_HTTP_PORT", "3500")


async def schedule_reminder(task_id: int, remind_at: str, user_id: str, title: str):
    """Schedule reminder using Dapr Jobs API."""
    async with httpx.AsyncClient() as client:
        await client.post(
            f"http://localhost:{DAPR_HTTP_PORT}/v1.0-alpha1/jobs/reminder-task-{task_id}",
            json={
                "dueTime": remind_at,
                "data": {
                    "task_id": task_id,
                    "user_id": user_id,
                    "title": title,
                    "type": "reminder"
                }
            }
        )


def process_reminder_event(event: dict):
    """Process reminder event from Kafka."""
    import asyncio
    asyncio.run(schedule_reminder(
        event["task_id"],
        event["remind_at"],
        event["user_id"],
        event["title"]
    ))
    print(f"Scheduled reminder for task {event['task_id']}")


def run_consumer():
    """Run Kafka consumer for reminders."""
    import time
    print("Notification service starting...")
    while True:
        try:
            consumer = KafkaConsumer(
                "reminders",
                bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
                value_deserializer=lambda m: json.loads(m.decode('utf-8')),
                group_id="notification-service",
                request_timeout_ms=5000,
                reconnect_backoff_ms=5000
            )
            print("Connected to Kafka. Processing reminders...")
            for message in consumer:
                try:
                    process_reminder_event(message.value)
                except Exception as e:
                    print(f"Error processing reminder: {e}")
        except Exception as e:
            print(f"Waiting for Kafka at {KAFKA_BOOTSTRAP_SERVERS}... ({e})")
            time.sleep(10)


if __name__ == "__main__":
    run_consumer()

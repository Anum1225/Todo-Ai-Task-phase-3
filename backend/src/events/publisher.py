"""Kafka event publisher for event-driven architecture."""

import json
import os
from datetime import datetime
from typing import Any, Dict
from kafka import KafkaProducer
from dotenv import load_dotenv

load_dotenv()

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")


class EventPublisher:
    """Publishes events to Kafka topics."""
    
    def __init__(self):
        try:
            self.producer = KafkaProducer(
                bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
                value_serializer=lambda v: json.dumps(v).encode('utf-8'),
                request_timeout_ms=5000  # Fail fast if no broker
            )
            print(f"Connected to Kafka at {KAFKA_BOOTSTRAP_SERVERS}")
        except Exception as e:
            print(f"Warning: Could not connect to Kafka at {KAFKA_BOOTSTRAP_SERVERS}: {e}")
            self.producer = None
    
    def publish_task_event(self, event_type: str, task_data: Dict[str, Any], user_id: str):
        """Publish task event to task-events topic."""
        if not self.producer:
            return
            
        event = {
            "event_type": event_type,
            "task_data": task_data,
            "user_id": user_id,
            "timestamp": datetime.utcnow().isoformat()
        }
        self.producer.send("task-events", value=event)
    
    def publish_reminder(self, task_id: int, title: str, due_at: str, remind_at: str, user_id: str):
        """Publish reminder event to reminders topic."""
        if not self.producer:
            return
            
        event = {
            "task_id": task_id,
            "title": title,
            "due_at": due_at,
            "remind_at": remind_at,
            "user_id": user_id,
            "timestamp": datetime.utcnow().isoformat()
        }
        self.producer.send("reminders", value=event)
    
    def close(self):
        """Close producer connection."""
        self.producer.close()


_publisher = None

def get_event_publisher() -> EventPublisher:
    """Get or create event publisher singleton."""
    global _publisher
    if _publisher is None:
        _publisher = EventPublisher()
    return _publisher

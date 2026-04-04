from __future__ import annotations

import asyncio

from aiokafka import AIOKafkaConsumer

from src.core.config import settings

_consumer: AIOKafkaConsumer | None = None
_consumer_task: asyncio.Task[None] | None = None
_stop_event = asyncio.Event()


async def _consume_forever() -> None:
    assert _consumer is not None
    try:
        await _consumer.start()
        while not _stop_event.is_set():
            await asyncio.sleep(0.5)
    finally:
        await _consumer.stop()


async def start_kafka_consumer() -> None:
    global _consumer, _consumer_task
    if _consumer_task is not None:
        return

    _stop_event.clear()
    _consumer = AIOKafkaConsumer(
        settings.kafka.topics["MARKET_TRADES"],
        bootstrap_servers=settings.kafka.bootstrap_servers,
        enable_auto_commit=True,
        group_id="psaa-api",
    )
    _consumer_task = asyncio.create_task(_consume_forever())


async def stop_kafka_consumer() -> None:
    global _consumer_task, _consumer
    _stop_event.set()
    if _consumer_task is not None:
        _consumer_task.cancel()
        try:
            await _consumer_task
        except asyncio.CancelledError:
            pass
    _consumer_task = None
    _consumer = None

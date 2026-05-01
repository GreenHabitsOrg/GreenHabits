import logging
from datetime import datetime, timezone
from typing import Any, Dict, Iterable, List, Optional
from zoneinfo import ZoneInfo

from firebase_admin import messaging

from database.firestore import get_firestore_client


logger = logging.getLogger(__name__)

CATEGORY_SOCIAL = "social"
CATEGORY_TASKS = "tasks"
CATEGORY_SUMMARY = "summary"

DEFAULT_CATEGORY_PREFS = {
	CATEGORY_SOCIAL: True,
	CATEGORY_TASKS: True,
	CATEGORY_SUMMARY: True,
}

DAILY_RESET_HOUR = 7
DAILY_RESET_END_MINUTE = 30
WEEKLY_SUMMARY_HOUR = 19
WEEKLY_SUMMARY_END_MINUTE = 30
WEEKLY_SUMMARY_WEEKDAY = 6  # Sunday


def _normalize_notification_settings(user_data: Dict[str, Any]) -> Dict[str, Any]:
	settings = user_data.get("settings") or {}
	categories = settings.get("notificationCategories") or {}
	return {
		"enabled": bool(settings.get("notificationsEnabled", True)),
		"categories": {
			key: bool(categories.get(key, DEFAULT_CATEGORY_PREFS[key]))
			for key in DEFAULT_CATEGORY_PREFS
		},
	}


def _should_send(settings: Dict[str, Any], category: Optional[str]) -> bool:
	if not settings.get("enabled", False):
		return False

	if not category:
		return True

	return settings.get("categories", {}).get(category, True)


def _get_user_doc(user_id: str) -> Optional[Dict[str, Any]]:
	db = get_firestore_client()
	snapshot = db.collection("users").document(user_id).get()
	if not snapshot.exists:
		return None
	return snapshot.to_dict() or {}


def _get_active_tokens(user_id: str) -> List[str]:
	db = get_firestore_client()
	tokens_ref = db.collection("users").document(user_id).collection("deviceTokens")
	tokens = []
	for token_doc in tokens_ref.stream():
		data = token_doc.to_dict() or {}
		if data.get("disabled") is True:
			continue
		token = data.get("token") or token_doc.id
		if token:
			tokens.append(str(token))
	return tokens


def _stringify_payload(data: Dict[str, Any]) -> Dict[str, str]:
	return {key: str(value) for key, value in data.items() if value is not None}


def _send_push(tokens: Iterable[str], title: str, body: str, data: Dict[str, Any]) -> None:
	tokens_list = [token for token in tokens if token]
	if not tokens_list:
		return

	message = messaging.MulticastMessage(
		tokens=tokens_list,
		notification=messaging.Notification(title=title, body=body),
		data=_stringify_payload(data),
		android=messaging.AndroidConfig(priority="high"),
	)

	if hasattr(messaging, "send_each_for_multicast"):
		response = messaging.send_each_for_multicast(message)
	elif hasattr(messaging, "send_multicast"):
		response = messaging.send_multicast(message)
	else:
		messages = [
			messaging.Message(
				token=token,
				notification=messaging.Notification(title=title, body=body),
				data=_stringify_payload(data),
				android=messaging.AndroidConfig(priority="high"),
			)
			for token in tokens_list
		]
		response = messaging.send_all(messages)
	logger.info(
		"Push sent: success=%s failure=%s",
		response.success_count,
		response.failure_count,
	)


def send_notification_to_user(
	*,
	user_id: str,
	title: str,
	body: str,
	data: Dict[str, Any],
	category: Optional[str] = None,
) -> None:
	user_data = _get_user_doc(user_id)
	if not user_data:
		return

	settings = _normalize_notification_settings(user_data)
	if not _should_send(settings, category):
		return

	tokens = _get_active_tokens(user_id)
	_send_push(tokens, title, body, data)


def send_friend_request_received(user_id: str, sender_id: str, sender_name: str) -> None:
	send_notification_to_user(
		user_id=user_id,
		title="New friend request",
		body=f"{sender_name} sent you a friend request.",
		data={
			"type": "friend_request_received",
			"senderId": sender_id,
			"senderName": sender_name,
		},
		category=CATEGORY_SOCIAL,
	)


def send_friend_request_accepted(user_id: str, friend_id: str, friend_name: str) -> None:
	send_notification_to_user(
		user_id=user_id,
		title="Friend request accepted",
		body=f"{friend_name} accepted your friend request.",
		data={
			"type": "friend_request_accepted",
			"friendId": friend_id,
			"friendName": friend_name,
		},
		category=CATEGORY_SOCIAL,
	)


def send_validation_status_notification(
	user_id: str,
	status: str,
	task_id: Optional[str],
	message: Optional[str] = None,
) -> None:
	if status == "validated":
		title = "Task completed"
		body = "Your task has been validated successfully."
		notification_type = "task_completed"
	else:
		title = "Validation failed"
		body = message or "We could not validate your task."
		notification_type = "validation_failed"

	send_notification_to_user(
		user_id=user_id,
		title=title,
		body=body,
		data={
			"type": notification_type,
			"taskId": task_id or "",
			"status": status,
		},
		category=CATEGORY_TASKS,
	)


def _parse_timezone(user_data: Dict[str, Any]) -> ZoneInfo:
	timezone_name = user_data.get("timezone") or "UTC"
	try:
		return ZoneInfo(str(timezone_name))
	except Exception:
		return ZoneInfo("UTC")


def _should_send_daily_reset(user_data: Dict[str, Any], now_utc: datetime) -> Optional[str]:
	local_time = now_utc.astimezone(_parse_timezone(user_data))
	if local_time.weekday() >= 5:
		return None
	if local_time.hour != DAILY_RESET_HOUR or local_time.minute >= DAILY_RESET_END_MINUTE:
		return None

	local_date = local_time.date().isoformat()
	last_sent = (user_data.get("notificationState") or {}).get("dailyTaskResetLastSent")
	if last_sent == local_date:
		return None

	return local_date


def _should_send_weekly_summary(user_data: Dict[str, Any], now_utc: datetime) -> Optional[str]:
	local_time = now_utc.astimezone(_parse_timezone(user_data))
	if local_time.weekday() != WEEKLY_SUMMARY_WEEKDAY:
		return None
	if local_time.hour != WEEKLY_SUMMARY_HOUR or local_time.minute >= WEEKLY_SUMMARY_END_MINUTE:
		return None

	local_date = local_time.date().isoformat()
	last_sent = (user_data.get("notificationState") or {}).get("weeklySummaryLastSent")
	if last_sent == local_date:
		return None

	return local_date


def _update_notification_state(user_id: str, updates: Dict[str, Any]) -> None:
	db = get_firestore_client()
	if not updates:
		return

	payload = {}
	for key, value in updates.items():
		payload[f"notificationState.{key}"] = value

	db.collection("users").document(user_id).update(payload)


def send_daily_task_reset_notifications(now_utc: Optional[datetime] = None) -> None:
	db = get_firestore_client()
	now_utc = now_utc or datetime.now(timezone.utc)

	for user_snapshot in db.collection("users").stream():
		user_data = user_snapshot.to_dict() or {}
		user_id = user_snapshot.id
		settings = _normalize_notification_settings(user_data)

		if not _should_send(settings, CATEGORY_TASKS):
			continue

		local_date = _should_send_daily_reset(user_data, now_utc)
		if not local_date:
			continue

		tokens = _get_active_tokens(user_id)
		if not tokens:
			continue

		_send_push(
			tokens,
			title="Daily tasks reset",
			body="Your daily tasks have reset. Start a new streak today!",
			data={"type": "task_reset"},
		)

		_update_notification_state(user_id, {"dailyTaskResetLastSent": local_date})


def send_weekly_summary_notifications(now_utc: Optional[datetime] = None) -> None:
	db = get_firestore_client()
	now_utc = now_utc or datetime.now(timezone.utc)

	for user_snapshot in db.collection("users").stream():
		user_data = user_snapshot.to_dict() or {}
		user_id = user_snapshot.id
		settings = _normalize_notification_settings(user_data)

		if not _should_send(settings, CATEGORY_SUMMARY):
			continue

		local_date = _should_send_weekly_summary(user_data, now_utc)
		if not local_date:
			continue

		tokens = _get_active_tokens(user_id)
		if not tokens:
			continue

		_send_push(
			tokens,
			title="Weekly CO2 summary",
			body="Your weekly CO2 summary is ready in the Stats tab.",
			data={"type": "weekly_co2_summary"},
		)

		_update_notification_state(user_id, {"weeklySummaryLastSent": local_date})

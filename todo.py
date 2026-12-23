# time_remaining = due_date - current_time
#
# urgency_ratio = estimated_time / time_remaining
#
# task_age = now - initiated_date
#
# deadlineScore = (estimated_time / time_remaining) * 100
#
# urgency = 0.8 * deadlineScore + 0.2 * task_age
#
# ageScore = min(initiated_date * 2, 40)
#
# rankScore = (priority * 0.4) + (urgency * 0.6)

from datetime import datetime, timedelta

# effortScoreMap = {"5-15 min": 0, "15-30 min": 25, "30-60 min": 50, "1-3 hr": 75, "3+ hr": 100}
# priority = 'Low'
# due_date = datetime.fromisoformat(ddate)
# print(due_date)
#
# now = datetime.now()
# print(now)

cat_color = {
    'Work': 'var(--primary)',
    'Personal': 'var(--info)',
    'Health': 'var(--red)',
    'Finance': 'var(--success)',
    'Shopping': 'var(--magenta)',
    'Learning': 'var(--green)',
    'Projects': 'var(--secondary)',
    'Ideas': 'var(--warning)',
    'Misc': 'var(--white)'
}

prp = {'Low': 1, 'Medium': 1.25, 'High': 1.5}


def readable_date(ddate):
    date = datetime.fromisoformat(ddate).strftime("%d %b %Y %H:%M")
    return date


def due_left(ddate):
    now = datetime.now()
    due_date = datetime.fromisoformat(ddate)
    if now < due_date:
        time_left = due_date - now
        days = time_left.days
        hours, remainder = divmod(time_left.seconds, 3600)
        minutes = remainder // 60
        seconds = remainder % 60
        return {"days": days, "hrs": hours, "mins": minutes, "secs": seconds}
    else:
        return {"days": 0, "hrs": 0, "mins": 0, "secs": 0}


def time_to_string(eta):
    time, unit = eta[0][1], eta[1]
    if unit == 'min':
        return timedelta(minutes=time)
    elif unit == 'hrs':
        return timedelta(hours=time)
    elif unit == 'days':
        return timedelta(days=time)


def urgency(todo):
    priority = prp[todo['Priority']]
    eta = todo['Eta']
    now = datetime.now()
    due_date = datetime.fromisoformat(todo['Due Date'])
    if now < due_date:
        time_remaining = due_date - now
        estimated_time = time_to_string(eta)
        time_ratio = estimated_time / time_remaining
        urgency_rate = min(100, round(time_ratio * 100 * priority, 2))
        return int(round(urgency_rate))
    else:
        return 100

# print(date_readable(ddate))

# todos = []
# category = ['Work', 'Personal', 'Health', 'Finance', 'Shopping', 'Learning', 'Projects', 'Ideas']
# priority = ['Low', 'Medium', 'High']
# while True:
#     task = input("Enter todo task: ")
#     for idx, cat in enumerate(category):
#         print(f"{idx + 1}. {cat}")
#     cat_num = int(input(f"Choose task category (1 - {idx + 1}): "))
#     for idx, prp in enumerate(priority):
#         print(f"{idx + 1}. {prp}")
#     prior = int(input(f"Choose task priority (1 - {idx + 1}): "))
#     todos.append({"Task": task, "Category": category[cat_num - 1], "Priority": priority[prior - 1]})
#     print(*todos)
#     print()
#     exit = input("To exit type 'quit' or continue: ")
#     if exit.lower() == 'quit':
#         break

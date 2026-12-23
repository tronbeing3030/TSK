from flask import Flask, jsonify, render_template, request

todos = [
    {'id': 1, 'Task': 'Finish report', 'Category': 'Work', 'Priority': 'High', 'Due Date': '2027-01-25T21:21', 'Eta': [(5, 15), 'min'], 'Checked': False},
    {'id': 2, 'Task': 'Buy new shirt', 'Category': 'Shopping', 'Priority': 'Low', 'Due Date': '2027-02-01T03:45', 'Eta': [(1, 4), 'days'], 'Checked': False},
    {'id': 3, 'Task': 'Drink water', 'Category': 'Health', 'Priority': 'Medium', 'Due Date': '2027-01-01T06:50', 'Eta': [(1, 5), 'min'], 'Checked': False}
]

category = ['Work', 'Personal', 'Health', 'Finance', 'Shopping', 'Learning', 'Projects', 'Ideas', 'Misc']
priority = ['Low', 'Medium', 'High']
minutes = [(1, 5), (5, 15), (15, 30), (30, 60)]
hours = [(1, 3), (3, 6), (6, 12), (12, 24)]
days = [(1, 4), (5, 10), (10, 20), (20, 30)]
time = {'min': minutes, 'hrs': hours, 'days': days}

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


def find_todo_index(t_id):
    return next((index for index, todo in enumerate(todos) if todo['id'] == t_id), None)


def build_todo(data, todo_id=None, checked=False):
    time_measure = time[data['time']]
    eta_index = int(data['eta'])
    return {
        'id': todo_id if todo_id is not None else (todos[-1]['id'] + 1 if todos else 1),
        'Task': data['task'].strip(),
        'Category': category[int(data['cat']) - 1],
        'Priority': priority[int(data['prp']) - 1],
        'Due Date': data['due-date'],
        'Eta': [time_measure[eta_index], data['time']],
        'Checked': checked
    }


@app.route("/api/todos", methods=["GET"])
def get_todos():
    return jsonify(todos)


@app.route("/api/todos", methods=["POST"])
def add_todo():
    data = request.get_json()
    todos.append(build_todo(data))
    return jsonify(todos), 201


@app.route("/api/todos/<int:t_id>", methods=["PUT"])
def edit_todo(t_id):
    todo_index = find_todo_index(t_id)
    if todo_index is None:
        return jsonify(todos), 404

    checked = todos[todo_index]['Checked']
    todos[todo_index] = build_todo(request.get_json(), todo_id=t_id, checked=checked)
    return jsonify(todos)


@app.route("/api/todos/<int:t_id>", methods=["DELETE"])
def delete_todo(t_id):
    todo_index = find_todo_index(t_id)
    if todo_index is not None:
        todos.pop(todo_index)
    return jsonify(todos)


@app.route("/api/todos/<int:t_id>/toggle", methods=["PATCH"])
def toggle_todo(t_id):
    todo_index = find_todo_index(t_id)
    if todo_index is None:
        return jsonify(todos), 404

    todos[todo_index]['Checked'] = not todos[todo_index]['Checked']
    return jsonify(todos)


if __name__ == "__main__":
    app.run(debug=True)

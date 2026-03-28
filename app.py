from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import sqlite3
import datetime

app = FastAPI(title="Weekly To-Do List")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "todos.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            day_of_week TEXT NOT NULL,
            is_completed BOOLEAN NOT NULL DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            completed_at DATETIME
        )
    ''')
    conn.commit()
    conn.close()

init_db()

class TaskCreate(BaseModel):
    title: str
    day_of_week: str

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    day_of_week: Optional[str] = None
    is_completed: Optional[bool] = None

class TaskResponse(BaseModel):
    id: int
    title: str
    day_of_week: str
    is_completed: bool

@app.get("/api/tasks", response_model=List[TaskResponse])
def get_tasks():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    c.execute("SELECT * FROM tasks")
    rows = c.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@app.post("/api/tasks", response_model=TaskResponse)
def create_task(task: TaskCreate):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("INSERT INTO tasks (title, day_of_week, is_completed) VALUES (?, ?, ?)", 
              (task.title, task.day_of_week, False))
    task_id = c.lastrowid
    conn.commit()
    conn.close()
    return {"id": task_id, "title": task.title, "day_of_week": task.day_of_week, "is_completed": False}

@app.put("/api/tasks/{task_id}", response_model=TaskResponse)
def update_task(task_id: int, task: TaskUpdate):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    
    # Check if exists
    c.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
    row = c.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Task not found")
        
    current = dict(row)
    
    update_fields = []
    params = []
    if task.title != None:
        update_fields.append("title = ?")
        params.append(task.title)
    if task.day_of_week != None:
        update_fields.append("day_of_week = ?")
        params.append(task.day_of_week)
    if task.is_completed != None:
        update_fields.append("is_completed = ?")
        params.append(task.is_completed)
        if task.is_completed:
            update_fields.append("completed_at = CURRENT_TIMESTAMP")
        else:
            update_fields.append("completed_at = NULL")
            
    if update_fields:
        query = f"UPDATE tasks SET {', '.join(update_fields)} WHERE id = ?"
        params.append(task_id)
        c.execute(query, tuple(params))
        conn.commit()
        
    c.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
    updated_row = c.fetchone()
    conn.close()
    return dict(updated_row)

@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    conn.close()
    return {"status": "success"}

@app.get("/api/analytics")
def get_analytics():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    
    # Task count by day
    c.execute("SELECT day_of_week, COUNT(*) as count FROM tasks GROUP BY day_of_week")
    day_counts = {row[0]: row[1] for row in c.fetchall()}
    
    # Completion rate
    c.execute("SELECT COUNT(*) FROM tasks")
    total_tasks = c.fetchone()[0] or 0
    
    c.execute("SELECT COUNT(*) FROM tasks WHERE is_completed = 1")
    completed_tasks = c.fetchone()[0] or 0
    
    completion_rate = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
    
    conn.close()
    
    days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    activity = [{"day": d[:3], "tasks": day_counts.get(d, 0)} for d in days]
    
    return {
        "completion_rate": round(completion_rate, 1),
        "streak": completed_tasks, # Simplified streak metric
        "activity": activity,
        "total": total_tasks,
        "completed": completed_tasks
    }

# Mount static files at the root
app.mount("/", StaticFiles(directory="static", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)

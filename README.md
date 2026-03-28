# 🌟 Aesthetic Weekly To-Do List

Hey there! 👋 Welcome to my sleek, interactive weekly planner.

I built this project because I believe managing your weekly schedule shouldn't feel like a chore or looking at a boring spreadsheet. I wanted something that actually feels *good* to look at and fun to use. So, I combined some beautiful modern web designs, super smooth animations, and a mini productivity dashboard to keep myself motivated!

## What makes it cool? ✨

- **Drag and Drop Everything:** You can effortlessly drag your tasks across the entire week (e.g., smoothly sliding a task from Monday straight to Friday). 
- **Vibe Check (Themes 🎨):** Not feeling the default colors? You can instantly switch between Light Mode ☀️ and Dark Mode 🌙, plus choose from 4 different color palettes (Indigo, Pink, Green, and Purple) to match whatever mood you're in.
- **Micro-Dashboard 📊:** Who doesn't like seeing their progress? There's a built-in analytics section that automatically calculates your weekly streak, your completion rate, and shows a bar chart of which days you're the busiest.
- **Your Personal Cheerleader 🎉:** Whenever you finally check off a task, an animated toast pops up with a randomized motivational quote to give you a little virtual high-five!

## The Nerd Stuff 💻

I wanted to keep things ridiculously light and simple without sacrificing performance. 
- **Frontend:** React, Tailwind CSS, Framer Motion, and `@dnd-kit`.
- **Backend:** Python with FastAPI and an ultra-simple SQLite database.

**The neatest part:** The frontend requires absolutely *zero build steps*. I didn't use `npm`, Node.js, or Webpack. The app cleverly uses ES modules (`esm.sh`) to natively load the React libraries directly within the browser on the fly. It just works right out of the box!

## Want to run it yourself? 🚀

If you want to play around with it locally, it's super easy to set up. You only really need Python installed on your computer.

1. **Clone this repo:**
   ```bash
   git clone https://github.com/YourUsername/YourRepoName.git
   cd YourRepoName
   ```

2. **Set up a quick Python environment:**
   ```bash
   python -m venv venv
   
   # If you're on Windows:
   .\venv\Scripts\activate
   # If you're on macOS/Linux:
   source venv/bin/activate
   
   # Install the backend server:
   pip install fastapi uvicorn sqlalchemy pydantic
   ```

3. **Start the server:**
   ```bash
   uvicorn app:app --host 127.0.0.1 --port 8000
   ```

4. **That's it!** Just pop open your browser, head to `http://127.0.0.1:8000/`, and start planning out your week!

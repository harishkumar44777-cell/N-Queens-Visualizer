
# 👑 N-Queens Visualizer

An interactive, high-performance web application to visualize the N-Queens backtracking algorithm. This project is specifically designed to bridge the gap between Java-based algorithmic logic and modern web-based UI visualization.

![N-Queens Preview](https://img.shields.io/badge/Algorithm-Backtracking-emerald)
![Tech](https://img.shields.io/badge/React-19-blue)
![Host](https://img.shields.io/badge/Streamlit-Ready-ff4b4b)

## 🚀 Features
- **Real-time Step-by-Step Visualization**: Watch the algorithm place queens and backtrack on conflicts.
- **Java Reference Panel**: An integrated code editor view showing the exact Java implementation used for the logic.
- **Adjustable Parameters**: Change board size (4x4 to 14x14) and animation speed dynamically.
- **Solution Browser**: Instantly calculate all solutions and navigate through them.
- **Performance Metrics**: Tracks execution time and algorithm progress.

## 🛠️ Tech Stack
- **Frontend**: React (ES Modules), Tailwind CSS
- **Algorithm**: Generator-based Backtracking (TypeScript)
- **Hosting Wrapper**: Streamlit (Python)

## 💻 Local Setup

### 1. Web Preview
Simply open `index.html` in a modern browser.

### 2. Streamlit Hosting
To run it as a Streamlit app locally:
```bash
pip install streamlit
streamlit run app.py
```

## 📂 Project Structure
- `index.html`: Main entry point with Tailwind CDN.
- `App.tsx`: Main UI logic and orchestration.
- `services/nQueensSolver.ts`: The core backtracking engine (Generator-based).
- `components/Chessboard.tsx`: Render logic for the grid and queen animations.
- `app.py`: Python wrapper for Streamlit deployment.

## 📄 License
MIT License - feel free to use this for academic or personal projects!

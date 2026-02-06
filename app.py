
import streamlit as st
import streamlit.components.v1 as components
import os

# Page Configuration
st.set_page_config(
    page_title="N-Queens Visualizer",
    page_icon="👑",
    layout="wide"
)

# FIX: Get the absolute path of the directory where app.py lives
# This prevents "FileNotFoundError" even if you run it from a different folder
current_dir = os.path.dirname(os.path.abspath(__file__))
path_to_html = os.path.join(current_dir, "index.html")

if os.path.exists(path_to_html):
    with open(path_to_html, "r", encoding="utf-8") as f:
        html_code = f.read()
    
    # This allows the app to be viewed inside Streamlit
    # We use a large height to ensure the chessboard and code panels fit
    components.html(html_code, height=950, scrolling=True)
else:
    # Diagnostic info to help the user if they are still lost
    st.error("### ❌ File Not Found: index.html")
    st.write(f"The script is looking in: `{current_dir}`")
    st.write("Files actually present in that folder:", os.listdir(current_dir))
    
    st.markdown("""
    ---
    ### 💡 Quick Fix:
    Your terminal is currently in the wrong folder. Follow these 2 steps:
    
    1. **Stop the current app** (Press `Ctrl+C` in your terminal).
    2. **Navigate to the project folder and run again**:
       ```powershell
       cd "C:\\Users\\HP\\Documents\\NQueensProject"
       streamlit run app.py
       ```
    """)

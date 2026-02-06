
import streamlit as st
import streamlit.components.v1 as components
import os

# Set page layout to wide
st.set_page_config(
    page_title="N-Queens Visualizer",
    page_icon="👑",
    layout="wide"
)

# Get the path to index.html
current_dir = os.path.dirname(os.path.abspath(__file__))
path_to_html = os.path.join(current_dir, "index.html")

if os.path.exists(path_to_html):
    with open(path_to_html, "r", encoding="utf-8") as f:
        html_code = f.read()
    
    # Render the visualizer
    # We use a large height to ensure the board and code reference fit well
    components.html(html_code, height=1000, scrolling=True)
else:
    st.error("Error: 'index.html' not found. Please ensure it is in the same folder as this script.")

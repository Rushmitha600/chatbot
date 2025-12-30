import streamlit as st
from chatbot import get_response

st.set_page_config(
    page_title="AI FAQ Chatbot",
    page_icon="🤖",
    layout="centered"
)

st.title("🤖 AI FAQ Chatbot")
st.write("Ask questions about Artificial Intelligence & CodeAlpha Internship")

# Initialize chat history
if "chat_history" not in st.session_state:
    st.session_state.chat_history = []

# Sidebar
st.sidebar.title("⚙️ Options")
if st.sidebar.button("🧹 Clear Chat"):
    st.session_state.chat_history = []

# User input
user_input = st.text_input(
    "💬 Type your question:",
    placeholder="Ask something about AI ..."
)

# Process input
if user_input:
    response = get_response(user_input)
    st.session_state.chat_history.append({
        "user": user_input,
        "bot": response
    })

# Display chat history
for chat in st.session_state.chat_history:
    st.markdown(
        f"""
        **🧑 You:** {chat['user']}

        **🤖 Bot:** {chat['bot']}
        ---
        """
    )

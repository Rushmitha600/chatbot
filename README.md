# 🤖 FAQ Chatbot – AI Application

A **web-based AI-powered FAQ Chatbot** that answers user questions using **Natural Language Processing (NLP)** techniques.  
This project is developed as part of **CodeAlpha Internship – Task 2**.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the Application
```bash
python app.py
```

The app will automatically open in your browser at **http://localhost:5000**

## 📁 Project Structure

```
CODEALPHA_FAQ_CHATBOT/
│
├── core/                      # Core logic (optional modular code)
│
├── screenshots/               # Project screenshots
│   ├── Screenshot_1.png
│   └── Screenshot_2.png
│
├── static/
│   ├── css/
│   │   └── style.css          # Chat UI styling
│   └── js/
│       └── app.js             # Frontend chat logic
│
├── templates/
│   └── index.html             # Chatbot UI template
│
├── app.py                     # Main Flask application
├── chatbot.py                 # Chatbot response handling
├── nlp_processor.py           # NLP preprocessing logic
├── similarity_matcher.py      # TF-IDF & cosine similarity
├── faq_data.json              # FAQ dataset (JSON format)
├── faqs.csv                   # FAQ dataset (CSV format)
├── requirements.txt           # Project dependencies
├── .gitignore                 # Git ignored files
└── README.md                  # Project documentation

```

## 📦 Dependency Summary

### ✅ Required (Must Have)
- `flask` - Web server framework
- `scikit-learn` - Machine learning & TF-IDF vectorization
- `numpy` - Numerical operations
- `nltk` - Natural Language Processing
- `pandas` - Data manipulation & CSV handling

### ⚠️ Optional
- `matplotlib`, `seaborn`, `plotly` - Data visualization

See [requirements.txt](requirements.txt) for details.

## 🎯 Features

✅ AI-powered FAQ matching using TF-IDF & cosine similarity  
✅ Natural Language Processing for user queries  
✅ Real-time question answering  
✅ Clean, responsive web UI  
✅ Support for multiple FAQ datasets (JSON & CSV formats)

## 🖥️ Usage

1. **Start the app:**
   ```bash
   python app.py
   ```

2. **Open in browser:**
   - Automatically opens: `http://localhost:5000`
   - Or manually navigate to that URL

3. **Ask a question:**
   - Type your question in the chat interface
   - The chatbot will match it with the best FAQ answer
   - See instant responses powered by NLP

4. **Stop the app:**
   - Press `Ctrl+C` in the terminal

## 🧠 How It Works

The chatbot uses advanced NLP techniques:
- **TF-IDF Vectorization** - Converts text to numerical features
- **Cosine Similarity** - Measures semantic similarity between queries and FAQs
- **NLTK Processing** - Tokenization and preprocessing
- Returns the most relevant FAQ answer in real-time

## 🔧 Future Enhancements

- [ ] Multi-language support
- [ ] Advanced intent recognition
- [ ] User feedback & model retraining
- [ ] Conversation history & analytics
- [ ] Integration with external APIs
- [ ] Confidence score display

## 📝 Notes

- TF-IDF matching provides fast & accurate FAQ retrieval
- Supports both JSON and CSV FAQ datasets
- Runs on localhost (no internet required)
- Lightweight and easy to customize with your own FAQs

## ⚠️ Troubleshooting

**Port 5000 already in use?**
- Edit `app.py`: change `port=5000` to another port (e.g., `5001`)
- Or run: `python app.py --port 5001`

**No FAQ matches found?**
- Verify FAQ data in `faq_data.json` or `faqs.csv`
- Check that your question is similar to FAQ entries
- Adjust similarity threshold in `similarity_matcher.py` if needed

**Module not found errors?**
- Run: `pip install -r requirements.txt`
- Ensure you're using Python 3.7+

---

**Made with ❤️ for FAQ chatbots**
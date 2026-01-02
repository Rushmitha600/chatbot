"""
COMPLETE FAQ CHATBOT - Flask Backend
Internship Project - Production Ready
"""

from flask import Flask, render_template, request, jsonify
from core.faq_engine import FAQEngine
from core.matcher import FAQMatcher
from datetime import datetime
import nltk
import json

# Download NLTK data
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('wordnet', quiet=True)

app = Flask(__name__)
app.secret_key = 'faq-chatbot-secret-key-2024'

# Initialize FAQ system
print("=" * 50)
print("🚀 INITIALIZING FAQ CHATBOT SYSTEM")
print("=" * 50)

faq_engine = FAQEngine()
if faq_engine.load_faqs('faq_data.json'):
    print(f"✅ Loaded {len(faq_engine.faqs)} FAQs")
    faq_matcher = FAQMatcher(faq_engine)
    print("✅ NLP Engine initialized successfully")
else:
    print("❌ Failed to load FAQs")
    faq_matcher = None

# Store feedback
feedback_data = []

@app.route('/')
def home():
    """Render main interface"""
    categories = faq_engine.get_categories() if faq_engine else []
    return render_template('index.html', categories=categories)

@app.route('/api/chat', methods=['POST'])
def chat():
    """Handle chat messages"""
    if not faq_matcher:
        return jsonify({
            'success': False,
            'answer': 'System initialization failed. Please restart server.'
        }), 500
    
    try:
        data = request.get_json()
        user_message = data.get('message', '').strip()
        
        if not user_message:
            return jsonify({
                'success': False,
                'answer': 'Please enter a question.'
            })
        
        # Get match
        result = faq_matcher.find_match(user_message)
        
        # Add timestamp
        result['timestamp'] = datetime.now().strftime('%H:%M:%S')
        result['success'] = True
        
        return jsonify(result)
        
    except Exception as e:
        print(f"❌ Chat error: {e}")
        return jsonify({
            'success': False,
            'answer': 'Server error. Please try again.'
        }), 500

@app.route('/api/faqs')
def get_faqs():
    """Get all FAQs"""
    if not faq_engine:
        return jsonify({'faqs': [], 'categories': [], 'total': 0})
    
    return jsonify({
        'success': True,
        'faqs': faq_engine.faqs,
        'total': len(faq_engine.faqs),
        'categories': faq_engine.get_categories()
    })

@app.route('/api/feedback', methods=['POST'])
def save_feedback():
    """Save user feedback"""
    try:
        data = request.get_json()
        feedback = {
            'type': data.get('type', 'unknown'),
            'message': data.get('message', ''),
            'timestamp': datetime.now().isoformat(),
            'helpful': data.get('helpful', True)
        }
        
        feedback_data.append(feedback)
        print(f"📝 Feedback saved: {feedback['type']}")
        
        return jsonify({'success': True, 'message': 'Feedback saved'})
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/status')
def status():
    """Check system status"""
    return jsonify({
        'success': True,
        'status': 'online',
        'faqs_loaded': len(faq_engine.faqs) if faq_engine else 0,
        'system': 'FAQ Chatbot v2.0',
        'timestamp': datetime.now().isoformat()
    })

if __name__ == '__main__':
    print("\n" + "=" * 50)
    print("🌐 SERVER STARTING ON: http://localhost:5000")
    print("📊 API Status: http://localhost:5000/api/status")
    print("=" * 50 + "\n")
    app.run(debug=True, host='0.0.0.0', port=5000)
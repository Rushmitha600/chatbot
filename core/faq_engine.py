"""
COMPLETE FAQ ENGINE - NLP Processing
"""

import json
import re
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from sklearn.feature_extraction.text import TfidfVectorizer

class FAQEngine:
    def __init__(self):
        self.lemmatizer = WordNetLemmatizer()
        self.stop_words = set(stopwords.words('english'))
        self.vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')
        self.faqs = []
        self.questions = []
        self.answers = []
        self.categories = []
        self.tfidf_matrix = None
        
    def load_faqs(self, filepath):
        """Load and validate FAQs"""
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            if 'faqs' not in data:
                raise ValueError("Invalid FAQ format")
            
            self.faqs = data['faqs']
            self.questions = [faq['question'] for faq in self.faqs]
            self.answers = [faq['answer'] for faq in self.faqs]
            self.categories = list(set(faq['category'] for faq in self.faqs))
            
            return True
            
        except Exception as e:
            print(f"❌ Error loading FAQs: {e}")
            return False
    
    def preprocess_text(self, text):
        """Clean and process text"""
        # Convert to lowercase
        text = text.lower()
        
        # Remove special characters and numbers
        text = re.sub(r'[^a-zA-Z\s]', '', text)
        
        # Tokenize and process
        tokens = word_tokenize(text)
        tokens = [self.lemmatizer.lemmatize(token) 
                 for token in tokens 
                 if token not in self.stop_words and len(token) > 2]
        
        return ' '.join(tokens)
    
    def build_tfidf(self):
        """Build TF-IDF matrix"""
        processed_questions = [self.preprocess_text(q) for q in self.questions]
        self.tfidf_matrix = self.vectorizer.fit_transform(processed_questions)
        return self.vectorizer, self.tfidf_matrix
    
    def get_categories(self):
        """Get unique categories"""
        return self.categories
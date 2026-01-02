"""
COMPLETE FAQ MATCHER - Cosine Similarity
"""

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

class FAQMatcher:
    def __init__(self, faq_engine):
        self.engine = faq_engine
        self.vectorizer, self.tfidf_matrix = self.engine.build_tfidf()
    
    def find_match(self, query, threshold=0.15):
        """Find best matching FAQ"""
        # Process query
        processed_query = self.engine.preprocess_text(query)
        query_vector = self.vectorizer.transform([processed_query])
        
        # Calculate similarity
        similarities = cosine_similarity(query_vector, self.tfidf_matrix).flatten()
        best_idx = np.argmax(similarities)
        best_score = similarities[best_idx]
        
        if best_score >= threshold:
            return {
                'matched': True,
                'question': self.engine.questions[best_idx],
                'answer': self.engine.answers[best_idx],
                'confidence': float(best_score),
                'category': self.engine.faqs[best_idx]['category'],
                'id': self.engine.faqs[best_idx]['id']
            }
        else:
            return {
                'matched': False,
                'answer': "I'm not sure about that. Could you please rephrase your question or ask something else?",
                'confidence': float(best_score),
                'suggestions': self._get_suggestions(query)
            }
    
    def _get_suggestions(self, query):
        """Get suggested questions"""
        processed_query = self.engine.preprocess_text(query)
        query_vector = self.vectorizer.transform([processed_query])
        similarities = cosine_similarity(query_vector, self.tfidf_matrix).flatten()
        
        top_indices = np.argsort(similarities)[-3:][::-1]
        suggestions = []
        
        for idx in top_indices:
            if similarities[idx] > 0.05:
                suggestions.append(self.engine.questions[idx])
        
        return suggestions[:3]
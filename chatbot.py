import pandas as pd
import string
import nltk

from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

nltk.download("punkt")
nltk.download("stopwords")

# Load FAQ data
faq_data = pd.read_csv("faqs.csv")

questions = faq_data["question"].tolist()
answers = faq_data["answer"].tolist()

def preprocess(text):
    text = text.lower()
    tokens = word_tokenize(text)
    stop_words = set(stopwords.words("english"))
    tokens = [
        word for word in tokens
        if word not in stop_words and word not in string.punctuation
    ]
    return " ".join(tokens)

processed_questions = [preprocess(q) for q in questions]

vectorizer = TfidfVectorizer()
faq_vectors = vectorizer.fit_transform(processed_questions)

def get_response(user_input):
    user_input_clean = preprocess(user_input)
    user_vector = vectorizer.transform([user_input_clean])
    similarity = cosine_similarity(user_vector, faq_vectors)

    best_index = similarity.argmax()
    best_score = similarity[0][best_index]

    if best_score < 0.2:
        return "Sorry, I couldn't understand your question. Please try rephrasing it."

    return answers[best_index]

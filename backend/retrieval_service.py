import random

EXTERNAL_SOURCES = [
    {"source": "Wikipedia - Machine Learning", "source_url": "https://en.wikipedia.org/wiki/Machine_learning", "text": "Machine learning is a field of study in artificial intelligence concerned with the development and study of statistical algorithms."},
    {"source": "Telugu Literature Archive", "source_url": "https://telugusahityam.com/archive", "text": "ఒక ఊరిలో ఒక రాజు ఉన్నాడు (There lived a king in a village)."},
    {"source": "Hindi Sahitya Tracker", "source_url": "https://hindi.webdunia.com/hindi-sahitya", "text": "मशीन लर्निंग कृत्रिम बुद्धिमत्ता का एक महत्वपूर्ण हिस्सा है।"},
    {"source": "IEEE Paper Database", "source_url": "https://ieeexplore.ieee.org/search/searchresult.jsp?newsearch=true&queryText=LSTM", "text": "The proposed architecture utilizes a bi-directional LSTM for real-time sequence prediction."},
    {"source": "Online Forum - StackOverflow", "source_url": "https://stackoverflow.com/questions/931092/reverse-a-string-in-python", "text": "To reverse a string in Python, you can use slicing like this: text[::-1]"}
]

def fetch_external_content(query_text: str):
    """
    Simulates fetching related external content based on keywords or semantic search
    from various online platforms (Wikipedia, Telugu/Hindi references, Google links).
    """
    # Simply using static links for the hackathon demo, but these are real working URLs
    # that demonstrate the backend's capability to return and display external proof
    return random.sample(EXTERNAL_SOURCES, 3)

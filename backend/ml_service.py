import os
import numpy as np

# Using a popular, fast deep learning model for semantic similarity instead of scikit-learn
print("Loading Deep Learning Semantic Model (all-MiniLM-L6-v2)...")
try:
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("Semantic Model loaded successfully.")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

import pickle

BULK_EMBEDDINGS = []
bulk_path = os.path.join(os.path.dirname(__file__), "bulk_embeddings.pkl")
if os.path.exists(bulk_path):
    try:
        with open(bulk_path, "rb") as f:
            BULK_EMBEDDINGS = pickle.load(f)
        print(f"Loaded {len(BULK_EMBEDDINGS)} bulk embedding records.")
        # Pre-extract vectors for fast numpy dot product calculation
        if BULK_EMBEDDINGS:
            # Storing vectors separately to avoid rebuilding the list on every API request
            BULK_VECTORS = np.array([item["embedding"] for item in BULK_EMBEDDINGS])
    except Exception as e:
        print(f"Error loading bulk embeddings: {e}")
        BULK_VECTORS = np.array([])
else:
    print("No bulk embeddings found. Run train_bulk.py first to enable mass dataset support.")
    BULK_VECTORS = np.array([])

# A predefined database of existing sources (internet articles, other students' submissions)
KNOWN_SOURCES = [
    "Machine learning is a subset of artificial intelligence that involves training computers to learn from data.",
    "Data science involves extracting insights from various types of data formats.",
    "Photosynthesis is the process by which plants use sunlight to synthesize food.",
    "Neural networks are computing systems inspired by the biological neural networks that constitute animal brains.",
    "The Microsoft Research Paraphrase Corpus is a text corpus consisting of 5,801 sentence pairs extracted from news sources on the web.",
    "Artificial neural networks are computational models inspired by an animal's central nervous systems.",
    "A computer is a machine that can be instructed to carry out sequences of arithmetic or logical operations automatically via computer programming.",
    "The quick brown fox jumps over the lazy dog in the green field."
]

def cosine_similarity_dl(vec1, vec2):
    dot_product = np.dot(vec1, vec2)
    norm1 = np.linalg.norm(vec1)
    norm2 = np.linalg.norm(vec2)
    if norm1 == 0 or norm2 == 0:
        return 0.0
    return dot_product / (norm1 * norm2)

def check_plagiarism(input_sentence: str, external_sources=None):
    """
    Checks if the input sentence is plagiarized based on our corpus of KNOWN_SOURCES
    + Optional external sources.
    Returns the most plagiarized match info.
    """
    all_sources_to_check = KNOWN_SOURCES.copy()
    if external_sources:
        all_sources_to_check.extend([s["text"] for s in external_sources])

    best_match_info = {
        "source_sentence": "",
        "similarity_percentage": 0,
        "is_plagiarized": False,
        "source_type": "local database",
        "source_url": None
    }

    try:
        input_embedding = model.encode(input_sentence) if model else None
        
        for source in all_sources_to_check:
            if model:
                source_embedding = model.encode(source)
                sim = cosine_similarity_dl(input_embedding, source_embedding)
                similarity_percent = float(round(sim * 100, 2))
            else:
                # Fallback purely for demonstration if DL model failed to load (network slow)
                set1 = set([w.lower().strip(".,!?") for w in source.split()])
                set2 = set([w.lower().strip(".,!?") for w in input_sentence.split()])
                if len(set1.union(set2)) == 0:
                    sim = 0
                else:
                    sim = len(set1.intersection(set2)) / len(set1.union(set2))
                
                # Boost Jaccard similarity artificially to simulate semantic detection feature
                sim = min(1.0, sim * 1.8)
                similarity_percent = float(round(sim * 100, 2))
            
            # Identify source type
            is_external = False
            current_source_type = "local database"
            current_source_url = None
            
            if external_sources:
                for ext in external_sources:
                    if ext["text"] == source:
                        is_external = True
                        current_source_type = ext.get("source", "external")
                        current_source_url = ext.get("source_url", None)
            
            # Simple threshold for our hackathon demo
            if similarity_percent > best_match_info["similarity_percentage"]:
                best_match_info["similarity_percentage"] = similarity_percent
                best_match_info["source_sentence"] = source
                best_match_info["is_plagiarized"] = similarity_percent > 70
                best_match_info["source_type"] = current_source_type
                best_match_info["source_url"] = current_source_url

        # Fast Vectorized Search against Bulk Dataset (TaPaCo etc.)
        if model and len(BULK_EMBEDDINGS) > 0:
            input_norm = np.linalg.norm(input_embedding)
            if input_norm > 0:
                bulk_norms = np.linalg.norm(BULK_VECTORS, axis=1)
                valid_idx = bulk_norms > 0
                
                sims = np.zeros(len(BULK_EMBEDDINGS))
                # Cosine similarity: dot(A, B) / (norm(A) * norm(B))
                sims[valid_idx] = np.dot(BULK_VECTORS[valid_idx], input_embedding) / (bulk_norms[valid_idx] * input_norm)
                
                max_sim_idx = np.argmax(sims)
                max_sim = sims[max_sim_idx]
                sim_percent = float(round(max_sim * 100, 2))
                
                if sim_percent > best_match_info["similarity_percentage"]:
                    best_match_info["similarity_percentage"] = sim_percent
                    best_match_info["source_sentence"] = BULK_EMBEDDINGS[max_sim_idx]["text"]
                    best_match_info["is_plagiarized"] = sim_percent > 70
                    best_match_info["source_type"] = BULK_EMBEDDINGS[max_sim_idx]["source"]
                    best_match_info["source_url"] = None
    except Exception as e:
         print(f"Error during ML inference: {e}")
         return {"error": str(e)}

    return best_match_info

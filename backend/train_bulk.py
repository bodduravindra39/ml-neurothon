import os
import pickle
import time

print("Initializing Bulk Dataset Trainer...")

try:
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer('all-MiniLM-L6-v2')
    DL_AVAILABLE = True
except ImportError:
    print("Warning: sentence-transformers not installed. Ensure you are in the correct environment.")
    DL_AVAILABLE = False

def train_bulk_dataset(txt_path: str, source_name: str = "TaPaCo Reference", output_pkl: str = "bulk_embeddings.pkl", max_rows: int = 5000):
    """
    Reads a TaPaCo dataset .txt file (which contains tab-separated lines where the last 
    column is usually the sentence text). Generates SentenceTransformer embeddings for 
    up to `max_rows` to prevent massive memory/time lockup during the hackathon, 
    and saves them to a .pkl database.
    """
    if not DL_AVAILABLE:
        print("Cannot train bulk dataset without sentence-transformers.")
        return

    if not os.path.exists(txt_path):
        print(f"Error: {txt_path} not found.")
        return
        
    print(f"Loading dataset: {txt_path}")
    start_time = time.time()
    
    texts = []
    try:
        with open(txt_path, 'r', encoding='utf-8') as f:
            for line in f:
                parts = line.strip().split('\t')
                if len(parts) >= 3:
                    # Usually format is: id1 \t id2 \t text
                    text = parts[-1].strip()
                    if text:
                        texts.append(text)
                if len(texts) >= max_rows:
                    break
    except Exception as e:
        print(f"Error reading TXT: {e}")
        return
        
    if not texts:
        print("Error: No valid text lines found in the file.")
        return

    print(f"Processing {len(texts)} rows from {source_name}. Generating dense embeddings...")
    
    # Generate embeddings in batch
    embeddings = model.encode(texts, show_progress_bar=True)
    
    # Create the vector store
    vector_store = []
    for i in range(len(texts)):
        vector_store.append({
            "source": source_name,
            "text": texts[i],
            "embedding": embeddings[i]
        })
        
    print(f"Saving vector embeddings to {output_pkl}...")
    with open(output_pkl, "wb") as f:
        pickle.dump(vector_store, f)
        
    elapsed = time.time() - start_time
    print(f"Success! Embedded and saved {len(vector_store)} chunks in {elapsed:.2f} seconds.")
    print("Next step: Un-comment the 'load_bulk_embeddings' logic in ml_service.py to utilize this file.")

if __name__ == "__main__":
    # We will run this on the 'en.txt' dataset that was unzipped earlier
    dataset_path = r"C:\Users\boddu\OneDrive\Desktop\ML_Neurothon\data\tapaco_v1.0\en.txt"
    train_bulk_dataset(dataset_path, source_name="TaPaCo English Library", max_rows=5000)
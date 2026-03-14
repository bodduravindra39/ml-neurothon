import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, precision_score, recall_score, f1_score
import joblib
import os
from sklearn.metrics.pairwise import cosine_similarity
from datasets import load_dataset
import time

print("Loading MRPC Paraphrase Dataset...")
# We use the MRPC dataset which contains pairs of sentences with human annotations 
# indicating whether they capture a paraphrase/semantic equivalence relationship.
dataset = load_dataset('glue', 'mrpc')

train_df = pd.DataFrame(dataset['train'])
test_df = pd.DataFrame(dataset['test'])

# Syllabus: Data cleaning / Handling missing values
train_df.dropna(inplace=True)
test_df.dropna(inplace=True)

print(f"Loaded {len(train_df)} training pairs and {len(test_df)} test pairs.")

# Create the TF-IDF Vectorizer based on all text
print("Fitting TF-IDF Vectorizer...")
all_text = pd.concat([train_df['sentence1'], train_df['sentence2'], test_df['sentence1'], test_df['sentence2']])
vectorizer = TfidfVectorizer(stop_words='english', lowercase=True, max_features=10000)
vectorizer.fit(all_text)

def extract_features(df, vectorizer):
    print(f"Extracting features for {len(df)} pairs...")
    features = []
    
    # Process in batches for efficiency
    vec1 = vectorizer.transform(df['sentence1'].tolist())
    vec2 = vectorizer.transform(df['sentence2'].tolist())
    
    # Calculate cosine similarity
    # Multiply element-wise and sum over rows array to get cosine sim (since vectors are normalized usually, but tfidf might not be l2 normalized perfectly by default, but sklearn TfidfVectorizer does l2 normalization by default)
    sims = np.asarray(vec1.multiply(vec2).sum(axis=1)).flatten()
    
    # Length difference
    len1 = df['sentence1'].apply(lambda x: len(str(x).split())).values
    len2 = df['sentence2'].apply(lambda x: len(str(x).split())).values
    len_diffs = np.abs(len1 - len2)
    
    # Jaccard similarity approximation (word overlap)
    word_overlap = []
    for s1, s2 in zip(df['sentence1'], df['sentence2']):
        set1 = set(str(s1).lower().split())
        set2 = set(str(s2).lower().split())
        if len(set1.union(set2)) == 0:
            word_overlap.append(0)
        else:
            word_overlap.append(len(set1.intersection(set2)) / len(set1.union(set2)))
            
    features = np.column_stack((sims, len_diffs, word_overlap))
    return features

X_train = extract_features(train_df, vectorizer)
y_train = train_df['label'].values

X_test = extract_features(test_df, vectorizer)
y_test = test_df['label'].values

# Syllabus: Feature scaling
print("Scaling features...")
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

print("\n--- Training Models as per Syllabus ---")
models = {
    "Logistic Regression": LogisticRegression(max_iter=1000),
    "Decision Tree": DecisionTreeClassifier(max_depth=5),
    "Random Forest": RandomForestClassifier(random_state=42, n_estimators=100, max_depth=10, n_jobs=-1),
    "KNN": KNeighborsClassifier(n_neighbors=5),
    "Naive Bayes": GaussianNB()
}

best_model = None
best_acc = 0

for name, model in models.items():
    model.fit(X_train_scaled, y_train)
    predictions = model.predict(X_test_scaled)
    acc = accuracy_score(y_test, predictions)
    print(f"\n{name} Results:")
    # Syllabus: Evaluation Metrics (Accuracy, Precision, Recall, F1 Score, Confusion Matrix)
    print("Accuracy:", acc)
    print("Precision:", precision_score(y_test, predictions))
    print("Recall:", recall_score(y_test, predictions))
    print("F1 Score:", f1_score(y_test, predictions))
    print("Confusion Matrix:\n", confusion_matrix(y_test, predictions))
    if acc > best_acc:
        best_acc = acc
        best_model = model

# Syllabus: Linear Regression (for classification approximation)
lin_reg = LinearRegression()
lin_reg.fit(X_train_scaled, y_train)
lin_preds = np.round(lin_reg.predict(X_test_scaled)).clip(0, 1)
print("\nLinear Regression (Rounded) Accuracy:", accuracy_score(y_test, lin_preds))

print(f"\nBest Model selected for Backend: {type(best_model).__name__} (Accuracy: {best_acc})")

# Save the Vectorizer, Scaler, and Model
os.makedirs('../backend/models', exist_ok=True)
joblib.dump(vectorizer, '../backend/models/vectorizer.pkl')
joblib.dump(scaler, '../backend/models/scaler.pkl')
joblib.dump(best_model, '../backend/models/classifier.pkl')

print("Models and Scaler saved successfully in backend/models/")

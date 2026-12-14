import pandas as pd
import joblib
import os
#from sklearn.tree import DecisionTreeClassifier

from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder

# column names
columns = [

    "duration",
    "protocol_type",
    "service",
    "flag",
    "src_bytes",
    "dst_bytes",
    "land",
    "wrong_fragment",
    "urgent",
    "hot",
    "num_failed_logins",
    "logged_in",
    "num_compromised",
    "root_shell",
    "su_attempted",
    "num_root",
    "num_file_creations",
    "num_shells",
    "num_access_files",
    "num_outbound_cmds",
    "is_host_login",
    "is_guest_login",
    "count",
    "srv_count",
    "serror_rate",
    "srv_serror_rate",
    "rerror_rate",
    "srv_rerror_rate",
    "same_srv_rate",
    "diff_srv_rate",
    "srv_diff_host_rate",
    "dst_host_count",
    "dst_host_srv_count",
    "dst_host_same_srv_rate",
    "dst_host_diff_srv_rate",
    "dst_host_same_src_port_rate",
    "dst_host_srv_diff_host_rate",
    "dst_host_serror_rate",
    "dst_host_srv_serror_rate",
    "dst_host_rerror_rate",
    "dst_host_srv_rerror_rate",

    "attack",

    "difficulty"

]

train_data = pd.read_csv("dataset/KDDTrain+.txt", names=columns)
test_data = pd.read_csv("dataset/KDDTest+.txt", names=columns)


train_data["attack"]=train_data["attack"].apply(
    lambda x:"Normal" if x=="normal" else "Attack"
)
test_data["attack"] = test_data["attack"].apply(
    lambda x:"Normal" if x=="normal" else "Attack"
)

categorical_columns = ["protocol_type","service","flag"]

encoders = {}

for column in categorical_columns:
    encoder = LabelEncoder()

    train_data[column]=encoder.fit_transform(train_data[column])
    test_data[column]=encoder.transform(test_data[column])
    encoders[column]=encoder

x_train = train_data.drop(["attack", "difficulty"], axis =1)
y_train = train_data["attack"]
x_test = test_data.drop(["attack","difficulty"], axis =1)
y_test = test_data["attack"]


model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(x_train, y_train)

predictions = model.predict(x_test)

accuracy = accuracy_score(y_test, predictions)

print(f"Model Accuracy: {accuracy}")

print("Classification Report:", classification_report(y_test, predictions))


os.makedirs('models', exist_ok=True)

joblib.dump(
    model,
    'models/models.pkl'
)

print("Model saved")
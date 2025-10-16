import joblib
import os

try:
    model_path = 'model_harga_rumah_rf_baru.joblib'
    if not os.path.exists(model_path):
        print(f"Error: File not found at {os.path.abspath(model_path)}")
    else:
        model = joblib.load(model_path)
        print(f"Model loaded successfully. Model type: {type(model)}")

        # Check for feature names stored in the model
        if hasattr(model, 'feature_names_in_'):
            print("Features required by the model:")
            print(list(model.feature_names_in_))
        elif hasattr(model, 'n_features_in_'):
            print(f"Model expects {model.n_features_in_} features, but the names are not stored.")
            print("Please provide the feature names and their exact order.")
        else:
            # If it's a pipeline, the actual model is usually the last step
            if hasattr(model, 'steps'):
                final_estimator = model.steps[-1][1]
                if hasattr(final_estimator, 'feature_names_in_'):
                    print("Features required by the model (from pipeline):")
                    print(list(final_estimator.feature_names_in_))
                elif hasattr(final_estimator, 'n_features_in_'):
                    print(f"Model (from pipeline) expects {final_estimator.n_features_in_} features, but the names are not stored.")
                    print("Please provide the feature names and their exact order.")
                else:
                    print("Could not automatically determine feature names from the model pipeline.")
            else:
                print("Could not automatically determine feature names from the model.")

except Exception as e:
    print(f"An error occurred while analyzing the model: {e}")

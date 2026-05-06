import pandas as pd

data = pd.read_csv('updated_cleaned_datasett.csv')  

clean_data = data.dropna()

small_data = clean_data[clean_data['SIZE'] == 'SMALL']
medium_data = clean_data[clean_data['SIZE'] == 'MEDIUM']
large_data = clean_data[clean_data['SIZE'] == 'LARGE']

if len(small_data) >= 100 and len(medium_data) >= 100 and len(large_data) >= 100:
    small_sample = small_data.sample(n=100, random_state=42)
    medium_sample = medium_data.sample(n=100, random_state=42)
    large_sample = large_data.sample(n=100, random_state=42)

    sample_data = pd.concat([small_sample, medium_sample, large_sample])

    sample_data.to_csv('data/cleaned_dataset.csv', index=False)

    print("Sample saved to cleaned_dataset.csv")
else:
    print("Not enough data in one or more size categories.")
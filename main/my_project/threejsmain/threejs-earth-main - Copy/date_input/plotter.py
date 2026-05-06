import json
import pandas as pd
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d import Axes3D

# Load JSON data
with open('predicted_positions.json', 'r') as f:
    data = json.load(f)

# Flatten JSON data for CSV conversion
flat_data = []
for segment in data:
    for point in segment:
        flat_data.append(point)

# Convert to DataFrame and save as CSV
df = pd.DataFrame(flat_data)
csv_file_path = 'predicted_positions.json'
df.to_csv(csv_file_path, index=False)
print(f"CSV file saved at {csv_file_path}")

# Plotting in 3D
fig = plt.figure()
ax = fig.add_subplot(111, projection='3d')
x_vals = df['x']
y_vals = df['y']
z_vals = df['z']
ax.scatter(x_vals, y_vals, z_vals, c=z_vals, cmap='viridis', marker='o')

ax.set_xlabel('X Coordinate')
ax.set_ylabel('Y Coordinate')
ax.set_zlabel('Z Coordinate')
plt.title("3D Map of Predicted Positions")
plt.show()
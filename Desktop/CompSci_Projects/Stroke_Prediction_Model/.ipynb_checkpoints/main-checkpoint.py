import matplotlib.pyplot as plt
import pandas as pd
import numpy as np

raw_data = pd.read_csv('healthcare-dataset-stroke-data.csv')
data = raw_data.copy(deep=True)


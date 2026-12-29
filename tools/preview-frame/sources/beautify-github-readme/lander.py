import time
fuel = [9, 7, 5, 4, 2, 1, 0]
def burn(second): return fuel[second]
def descend(height, thrust): return height-120/thrust
height = 900
for second in range(7): height = descend(height, burn(second)); time.sleep(.6)

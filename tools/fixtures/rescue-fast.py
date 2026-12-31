from myro import *

quarter = 0.4     # seconds for a quarter turn at speed 0.5: measure it for your gearing

def reach():
    # drive until something is close ahead
    while getObstacle("center") < 4500:
        forward(0.8)
    stop()

def redAt():
    # how many red pixels the camera sees, and their middle column
    count = 0
    total = 0
    for p in getPixels(takePicture()):
        if getRed(p) > 150 and getGreen(p) < 100 and getBlue(p) < 100:
            count += 1
            total += getX(p)
    if count == 0:
        return [0, 16]
    return [count, total / count]

state = "cross"
while timeRemaining(175):
    if state == "cross":
        # the long way round: a fast robot sticks on the gravel
        turnLeft(0.5, quarter)
        reach()
        turnRight(0.5, quarter)
        reach()
        turnRight(0.5, quarter)
        reach()
        turnLeft(0.5, quarter)
        reach()
        turnLeft(0.5, quarter)
        state = "search"
    elif state == "search":
        seen = redAt()
        if seen[0] > 3:
            state = "approach"
        else:
            turnRight(0.5, quarter / 6)
    elif state == "approach":
        seen = redAt()
        if seen[0] > 200:
            stop()
            beep(0.5, 880)
            state = "home"
        elif getObstacle("center") > 6000 or getStall():
            backward(0.5, 0.5)
        elif seen[0] == 0:
            stop()
            state = "search"
        else:
            move(0.6, (16 - seen[1]) * 0.02)
    elif state == "home":
        light = getLight()
        if light[1] < 150:
            stop()
            state = "done"
        elif getStall():
            # stuck at the gravel: back out and go round the top of the wall
            backward(1, 2)
            turnRight(0.5, quarter)
            reach()
            turnLeft(0.5, quarter)
            reach()
            turnLeft(0.5, quarter)
        elif getObstacle("center") > 4500:
            # a wall is in the way: turn left until the way is clear, then get past it
            while getObstacle("center") > 2500:
                turnLeft(0.5, quarter / 3)
            steps = 0
            while steps < 20 and getObstacle("center") < 4500:
                forward(0.8)
                steps += 1
            stop()
        elif min(light) > 2900:
            turnLeft(0.4, quarter / 3)
        else:
            turn = (light[2] - light[0]) * 0.0008
            move(0.7, max(-0.5, min(0.5, turn)))
    else:
        break
stop()

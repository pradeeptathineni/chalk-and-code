---
id: logic-and-circuits.building-in-logisim.first-circuit
title: "Your first circuit in Logisim"
summary: "Open Logisim-evolution, place input and output pins and one AND gate, wire them, and flip the inputs to watch the output change."
level: 1
tags: [logic, circuits, computer-science]
track: logic-and-circuits
unit: building-in-logisim
prerequisites: [logic-and-circuits.logic-gates.nand-nor-xor, logic-and-circuits.logic-gates.and-or-not, logic-and-circuits.logic-gates.gates-from-switches]
sims: [gate-bench]
sources:
  - { title: "Logisim-evolution (circuit simulator)", url: "https://github.com/logisim-evolution/logisim-evolution", license: "GPL-3.0", use: reference }
  - { title: "Logisim-evolution releases (downloads)", url: "https://github.com/logisim-evolution/logisim-evolution/releases", license: "GPL-3.0", use: reference }
  - { title: "Logisim (original site, Carl Burch's user's guide)", url: "http://www.cburch.com/logisim/", license: "GPL-2.0", use: reference }
  - { title: "CircuitVerse (browser circuit simulator)", url: "https://circuitverse.org", license: "MIT", use: reference }
audience: ["grades 6–8"]
defaultView: learn
estimatedMinutes: 45
---

> **After this lesson you can:**
> - open Logisim-evolution and find the tools you need for a first circuit
> - place input pins, an output pin, and a gate, and wire them together
> - flip an input with the Poke tool and read the output from its color
> - tell a working circuit from one that only looks finished

## From earlier lessons

- From [NAND, NOR, and XOR](../02-logic-gates/03-nand-nor-xor.md), unit 2: XOR gives 1 when two inputs differ.
- From [AND, OR, and NOT gates](../02-logic-gates/01-and-or-not.md), unit 2: OR needs at least one input, and NOT flips.
- From [Gates made from switches](../02-logic-gates/01b-gates-from-switches.md), unit 2: current needs an unbroken path.

Do two wires that don't touch pass anything between them?

<details><summary>Answer</summary>

No.

</details>

## Start here

A lamp's plug lies on the floor next to the socket. You press the lamp's switch. Will it light?

<details><summary>Answer</summary>

No. You already know this one: close to the socket is not connected. Parts on a screen are the same.

</details>

You know the four rows of the AND table. Let's build the circuit in Logisim and check each one.

Where would you put the two input pins (the parts where you set a 1 or a 0)? What would you connect to the output pin, the part that shows the answer?


## The common wrong idea

"If the parts are on the screen, the circuit works."

It feels right because in a drawing, parts side by side look like they belong together.

Place two input pins near an AND gate. Flip one pin. Its value changes, but the signal can't cross the gap to the gate.

Even if both inputs are 1, the output pin can't show the gate's 1 if you leave them unconnected. Try it below.

## The idea

**A circuit works only when wires join its parts, so you place the parts, wire them, and then test them.**

**Logisim-evolution** is a free program that lets you build logic circuits and test them. It runs on Windows, macOS, and Linux. Download it from the project's releases page. There's an installer for each system, and a `.jar` file that needs Java. If you can't install programs on your computer, [CircuitVerse](https://circuitverse.org) runs in a browser and does the same job. The ideas below carry over, but the button names differ.

You work in a large grid called the **canvas**. A list of parts runs down the left side, and a toolbar runs along the top. Today you need these:

| Name | What it is | What it does |
|---|---|---|
| Input pin | a box with a point on its right side | a place where you set a 1 or a 0 |
| Output pin | a box with a point on its left side | shows the value coming out |
| AND gate | the D shape | gives 1 only when both inputs are 1 |
| Wire | a line | carries a value from one part to another |
| Poke tool | a hand | flips an input pin when you click it |
| Edit tool | an arrow | selects, moves, and wires parts |

The toolbar has quick buttons for pins and common gates. The same parts are in the left list, under folders named Wiring and Gates. Click a part, then click on the canvas to place it. Gates have a few **attributes**, such as a label or the number of inputs. They show in a table below the list when a part is selected. For a 2-input gate, check that the number of inputs says 2.

**Colors tell you the value.** With the default colors, bright green means 1 and dark green means 0. Blue means the value is unknown. A gray wire means Logisim doesn't know how many bits it carries. Red means an error. For example, one output sends 0 and another sends 1 on the same wire.

**Wires.** With the Edit tool, drag from one connection point to another. If two connection points line up on the same grid point, they're already connected. Leaving space and drawing a wire makes the connection easier to see.

Switch to the Poke tool to test the circuit.

## Play with it

[![Gate bench simulation](../../../sims/gate-bench/preview.png)](../../../sims/gate-bench/index.html?mode=first)

Open the sim: [Gate bench](../../../sims/gate-bench/index.html?mode=first)

Wire one here first.

1. Put an **AND** gate in the slot. Press **Check my circuit** before you wire it, and read what it says.
2. Wire A, B, and Q. Flip the inputs, then check again.

Then do it in Logisim.

[![Gate bench simulation](../../../sims/gate-bench/preview.png)](../../../sims/gate-bench/index.html?mode=first)

Open the sim: [Gate bench](../../../sims/gate-bench/index.html?mode=first)

Wire one here first.

1. Put an **AND** gate in the slot. Press **Check my circuit** before you wire it, and read what it says.
2. Wire A, B, and Q. Flip the inputs, then check again.

Then do it in Logisim.

These steps use Logisim-evolution. You can also try the circuit in CircuitVerse.

1. Open the program. You'll get an empty canvas, usually named "main."
2. Place two **input pins** on the left. Call the top one A and the bottom one B. Place an **AND gate** to their right and an **output pin** to the right of the gate. Leave gaps between them.
3. Before you draw any wires, switch to the **Poke tool** and click an input pin. Which pin changes? What does the output pin show?
4. Switch back to the **Edit tool**. Draw a wire from the first input pin to the top input of the gate. Draw another from the second pin to the bottom input. Draw a third from the gate's output to the output pin.
5. Switch to the Poke tool. Click the input pins to set A and B, and read the output. Try all four combinations. Write down what you see in counting order: 00, 01, 10, 11.
6. With the Edit tool, click the wire between the gate and the output pin, and press Delete. Poke the inputs again. What does the output pin show now?
7. Put the wire back. Replace the AND gate with an OR gate, and check its four rows too.

## Worked example

Build A AND B and check it. Name the pins as you go.

1. Place the parts. Two input pins go in a column. The AND gate goes to their right. One output pin goes to the right of that.
2. Label the pins. With the Edit tool, click a pin, then type a label in its attributes. Call the inputs A and B and the output Q. Labels save you when a circuit gets crowded.
3. Wire A to the top input, B to the bottom input, and the gate's output to Q.
4. Predict before poking. AND gives 1 only when both inputs are 1. So Q should be 1 for one row and 0 for the other three.
5. Switch to the Poke tool. Start at 00. Click A to get 10, then B to get 11. Click A again to get 01. Read Q each time.
6. Compare the circuit to your prediction. With A=1 and B=1, Q turns bright green. With the other three rows, it's dark green. The circuit matches the table.

If a row doesn't match, leave the inputs where they are and trace the wires to Q.

## Your turn (faded example)

Build a NOT gate.

1. The parts are ___ input pin(s), one NOT gate, and one output pin.
2. Wire the input to the gate's ___, and the gate's output to the output pin.
3. Predict first. When A is 0, Q should be ___. When A is 1, Q should be ___.
4. Poke A and check. Does Logisim agree with you?
5. Why might Q already show 1 before you click A?

<details><summary>Answer</summary>

Wire one input pin to the flat side of the NOT gate. Connect the gate's output to Q. NOT flips the signal, so Q is 1 when A is 0 and 0 when A is 1. If A starts at 0, Q shows 1 before you click anything.

</details>

## Say why

Why can a circuit that looks right on screen do nothing? Say it aloud or write it, then compare.

<details><summary>Compare with a model answer</summary>

- A gate sees only what a wire brings to it.
- Parts side by side are not joined until a wire joins them.

</details>

## Practice

1. You wire A and B to an OR gate. You leave a gap between the gate's output and the output pin. You poke A to 1. What does the output pin show, and why?

<details><summary>Answer</summary>

The output pin shows an unknown value. A is 1, so the OR gate gives 1, but there's no connection to carry that 1 to the pin.

</details>

2. Predict, then test. Wire two inputs to an OR gate and an output pin. What should Q show for A=1, B=0, and for A=1, B=1? Which row separates OR from "one or the other but not both"?

<details><summary>Answer</summary>

Q is 1 for both rows, because OR is 1 when at least one input is 1. Row A=1, B=1 is the one that separates them. "One or the other but not both" would give 0 there, and OR gives 1. Poke it to check.

</details>

3. A friend's circuit shows a bright green output pin even though both input pins read 0. They say it must be a bug in Logisim. Name two possible reasons that don't involve a bug.

<details><summary>Answer</summary>

Check the gate first. A NAND gate gives 1 for 00 because AND gives 0 and NAND flips it. Then trace the wire back from the output pin. It might lead to a NOT gate connected to A. If A is 0, that gate gives 1.

</details>

4. Stretch. Wire an AND gate, then wire its output into a NOT gate, and the NOT gate's output into the output pin. Predict Q in counting order (00, 01, 10, 11), then test.

<details><summary>Answer</summary>

The AND gate gives 0, 0, 0, 1. The NOT gate flips each one, so Q is 1, 1, 1, 0. That's the NAND table. One gate feeding another is how larger circuits get built.

</details>

## Check yourself

1. What is the difference between an input pin and an output pin?
2. Which tool changes an input value, and which tool draws wires?
3. An output pin is blue. What does that tell you?

<details><summary>Answer</summary>

1. An input pin lets you choose a 1 or a 0. An output pin only shows the value that arrives.
2. Use the Poke tool (the hand) to flip a pin between 0 and 1. Use the Edit tool (the arrow) to drag a wire between connection points.
3. Blue means the value is unknown. Check the wire from the gate first. If it stops short of the pin, the signal can't reach it.

</details>

## Try it outside the lesson

**One thing to do today:** draw your AND circuit on paper from memory, with two input pins, the gate, the output pin, and all three wires.

**Worth keeping:** parts that sit side by side are not connected until a wire joins them.

## Where this goes next

Two inputs give you four rows, no matter how many gates you use. Add a third input and you have eight rows to check. In [Testing every row](./02-testing-every-row.md), you'll see how to keep track of them and catch a gate that only looks right.

## Sources and credits

Listed in the front matter and in [Credits](../../../credits.md).

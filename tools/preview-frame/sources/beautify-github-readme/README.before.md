# mayday

A Python script that records function calls while your program runs. If the program crashes, the last 30 seconds are written to a text file. If it does not crash, nothing is written.

## Usage

Copy `mayday.py` next to your program and run:

```
python mayday.py your_program.py
```

## What is recorded

- function names
- the values passed in
- the time of each call
- the error at the end

## License

MIT

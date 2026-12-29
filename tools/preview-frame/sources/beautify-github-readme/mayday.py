"""mayday: python mayday.py your_program.py. Keeps the last 30 seconds of calls in memory and writes them down only when the program crashes."""
import collections, runpy, sys, time, traceback
KEEP = 30.0; tape = collections.deque(); start = time.perf_counter()
def listen(frame, event, arg):
    if event != 'call' or frame.f_code.co_filename != sys.argv[0]: return
    now = time.perf_counter()-start; values = ', '.join(f'{k}={frame.f_locals[k]!r:.24}' for k in frame.f_code.co_varnames[:frame.f_code.co_argcount]); tape.append((now, frame.f_code.co_name, values))
    while tape and now-tape[0][0] > KEEP: tape.popleft()
if __name__ == '__main__':
    sys.argv = sys.argv[1:]; sys.setprofile(listen)
    try: runpy.run_path(sys.argv[0], run_name='__main__')
    except Exception as err:
        sys.setprofile(None); end = time.perf_counter()-start
        with open('mayday.txt', 'w') as out:
            for when, name, values in tape: out.write(f'-{end-when:05.2f} s  {name}({values})\n')
            out.write(f' 00.00 s  {type(err).__name__}: {err}\n')
        traceback.print_exc(); print('Last 30 seconds saved in mayday.txt'); sys.exit(1)

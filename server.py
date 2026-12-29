import functools
import http.server
import os

FOLDER = os.path.dirname(os.path.abspath(__file__))

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass  # no console under pythonw, so don't log


handler = functools.partial(QuietHandler, directory=FOLDER)
http.server.ThreadingHTTPServer(("127.0.0.1", 8765), handler).serve_forever()
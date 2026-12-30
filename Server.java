import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.file.*;

/** Run from this folder: java Server.java  (JDK 11+) */
public class Server {
    public static void main(String[] args) throws Exception {
        Path root = Path.of("").toAbsolutePath();
        HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 8080), 0);
        server.createContext("/", ex -> {
            String p = ex.getRequestURI().getPath();
            Path file = root.resolve(p.equals("/") ? "login.html" : p.substring(1)).normalize();
            if (!file.startsWith(root) || !Files.isRegularFile(file)) {
                ex.sendResponseHeaders(404, -1);
                ex.close();
                return;
            }
            String n = file.toString();
            String type = n.endsWith(".html") ? "text/html; charset=utf-8"
                    : n.endsWith(".css") ? "text/css"
                    : n.endsWith(".js") ? "text/javascript; charset=utf-8" : "application/octet-stream";
            byte[] body = Files.readAllBytes(file);
            ex.getResponseHeaders().set("Content-Type", type);
            ex.getResponseHeaders().set("Cache-Control", "no-store");
            ex.sendResponseHeaders(200, body.length);
            ex.getResponseBody().write(body);
            ex.close();
        });
        server.start();
        System.out.println("Open http://localhost:8080/login.html (Ctrl+C to stop)");
    }
}

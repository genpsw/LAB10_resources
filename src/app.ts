import express, { Request, Response } from "express";
import session from "express-session";
import path from "path";
import { seedUsers, todoItems, addTodo, deleteTodo } from "./data/seed";
import { requireLogin } from "./middleware/requireLogin";

const app = express();
const PORT = 3000;


/**  Step 1: Configure Express + EJS + Static files */
 app.use(express.urlencoded({ extended: true }));
 app.use(express.static(path.join(process.cwd(), "public")));
 app.set("view engine", "ejs");
 app.set("views", path.join(process.cwd(), "views"));


/**  Step 2: Configure session middleware (MemoryStore) */
// Session middleware (MemoryStore by default) — for learning/demo only
app.use(
  session({
    secret: "replace-with-a-strong-secret",
    resave: false,
    saveUninitialized: false,
  })
);

// home page
app.get("/", (req: Request, res: Response) => {
  res.render("index", { error: undefined });
});

/**  Step 3: Implement login with seed users */
app.post("/login", (req: Request, res: Response) => {
  const { username, password } = req.body;

  // look up the user in our in‑memory seed list
  const user = seedUsers.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    // authentication failed – render the home page with an error message
    return res.render("index", { error: "Invalid username or password" });
  }

  // success – store identifying information in the session and redirect
  req.session.userId = user.id;
  req.session.username = user.username;
  res.redirect("/todos");
});

/**  Step 5: Implement ToDo CRUD with seed data */
// ToDo list page (protected)
app.get("/todos", requireLogin, (req: Request, res: Response) => {
  res.render("list", {
    listTitle: "Your ToDo List",
    items: todoItems,
    username: req.session.username,
  });
});

// Add item (protected)
app.post("/add", requireLogin, (req: Request, res: Response) => {
  const name = req.body.newItem as string;
  if (name) {
    addTodo(name);
  }
  res.redirect("/todos");
});

// Delete item (protected)
app.post("/delete", requireLogin, (req: Request, res: Response) => {
  const id = parseInt(req.body.checkbox, 10);
  if (!isNaN(id)) {
    deleteTodo(id);
  }
  res.redirect("/todos");
});


/** Step 6: Logout */
app.post("/logout", (req: Request, res: Response) => {
  // destroy the session and send user back to login page
  req.session.destroy((err) => {
    // ignore error, just redirect anyway
    res.redirect("/");
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

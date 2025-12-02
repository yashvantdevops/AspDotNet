using System.Linq;

namespace aspnetapp.Data;

public static class DbInitializer
{
    public static void Initialize(AppDbContext context)
    {
        // Ensure database exists
        context.Database.EnsureCreated();

        // If there are any todos, DB has been seeded
        if (context.Todos.Any())
            return;

        var todos = new Todo[]
        {
            new Todo { Title = "Buy milk", IsDone = false },
            new Todo { Title = "Write unit tests", IsDone = false },
            new Todo { Title = "Call Alice", IsDone = true }
        };

        context.Todos.AddRange(todos);
        context.SaveChanges();
    }
}

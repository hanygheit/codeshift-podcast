namespace CodeShift.Ep009.Demo;

internal static class Program
{
    private static int Main(string[] args)
    {
        var mode = args.SingleOrDefault() ?? "--demo";
        return mode switch
        {
            "--demo" => RunDemo(),
            "--initial" => RunInitialChecks(),
            "--independent" => RunIndependentCheck(),
            "--fixed" => RunCorrectedChecks(),
            _ => PrintUsage(),
        };
    }

    private static int RunDemo()
    {
        Console.WriteLine("Synthetic local example only — no payment service or real account data.");
        Console.WriteLine();

        if (RunInitialChecks() != 0) return 1;

        Console.WriteLine();
        Console.WriteLine("Checking the flawed implementation against the business invariant:");
        if (!ExpectFailure(AssertTransferInvariant, TransferService.TransferFlawed))
        {
            Console.Error.WriteLine("The expected defect was not detected.");
            return 1;
        }

        Console.WriteLine();
        return RunCorrectedChecks();
    }

    private static int RunInitialChecks()
    {
        Console.WriteLine("Initial implementation — narrow generated-style checks:");
        var result = TransferService.TransferFlawed(NewSource(), NewDestination(), 10m, "request-1");
        var passed = RunCheck("reports completion", () => Equal(TransferStatus.Completed, result.Status));
        passed &= RunCheck("debits the source account", () => Equal(90m, result.Source.Balance));
        Console.WriteLine("These checks do not assert the destination credit or balance conservation.");
        return passed ? 0 : 1;
    }

    private static int RunIndependentCheck()
    {
        Console.WriteLine("Independent requirement-led invariant against the flawed implementation:");
        var source = NewSource();
        var destination = NewDestination();
        TransferService.TransferFlawed(source, destination, 10m, "request-1");
        return RunCheck("both balances reflect exactly one transfer", () =>
        {
            Equal(90m, source.Balance);
            Equal(30m, destination.Balance);
            Equal(120m, source.Balance + destination.Balance);
        })
            ? 0
            : 1;
    }

    private static int RunCorrectedChecks()
    {
        Console.WriteLine("Corrected implementation — independent business checks:");
        var passed = RunCheck("debits and credits exactly once", () =>
        {
            var source = NewSource();
            var destination = NewDestination();
            var result = TransferService.TransferCorrected(source, destination, 10m, "request-1");
            Equal(TransferStatus.Completed, result.Status);
            Equal(90m, source.Balance);
            Equal(30m, destination.Balance);
            Equal(120m, source.Balance + destination.Balance);
        });

        passed &= RunCheck("duplicate request does not transfer twice", () =>
        {
            var source = NewSource();
            var destination = NewDestination();
            TransferService.TransferCorrected(source, destination, 10m, "request-1");
            var replay = TransferService.TransferCorrected(source, destination, 10m, "request-1");
            Equal(TransferStatus.Replayed, replay.Status);
            Equal(90m, source.Balance);
            Equal(30m, destination.Balance);
        });

        passed &= RunCheck("non-positive amount is rejected without changing balances", () =>
        {
            var source = NewSource();
            var destination = NewDestination();
            var result = TransferService.TransferCorrected(source, destination, 0m, "request-2");
            Equal(TransferStatus.Rejected, result.Status);
            Equal(100m, source.Balance);
            Equal(20m, destination.Balance);
        });

        passed &= RunCheck("insufficient balance is rejected without changing balances", () =>
        {
            var source = NewSource();
            var destination = NewDestination();
            var result = TransferService.TransferCorrected(source, destination, 101m, "request-3");
            Equal(TransferStatus.Rejected, result.Status);
            Equal(100m, source.Balance);
            Equal(20m, destination.Balance);
        });

        return passed ? 0 : 1;
    }

    private static bool ExpectFailure(
        Action<Account, Account, TransferResult> assertion,
        Func<Account, Account, decimal, string, TransferResult> transfer)
    {
        var source = NewSource();
        var destination = NewDestination();
        var result = transfer(source, destination, 10m, "request-1");
        try
        {
            assertion(source, destination, result);
            Console.Error.WriteLine("UNEXPECTED PASS — the flawed implementation escaped detection.");
            return false;
        }
        catch (InvalidOperationException exception)
        {
            Console.WriteLine($"EXPECTED FAILURE — {exception.Message}");
            return true;
        }
    }

    private static void AssertTransferInvariant(Account source, Account destination, TransferResult result)
    {
        Equal(TransferStatus.Completed, result.Status);
        Equal(90m, source.Balance);
        Equal(30m, destination.Balance);
        Equal(120m, source.Balance + destination.Balance);
    }

    private static bool RunCheck(string name, Action assertion)
    {
        try
        {
            assertion();
            Console.WriteLine($"PASS  {name}");
            return true;
        }
        catch (InvalidOperationException exception)
        {
            Console.WriteLine($"FAIL  {name}: {exception.Message}");
            return false;
        }
    }

    private static void Equal<T>(T expected, T actual)
    {
        if (!EqualityComparer<T>.Default.Equals(expected, actual))
            throw new InvalidOperationException($"expected {expected}; got {actual}");
    }

    private static Account NewSource() => new("synthetic-source", 100m);
    private static Account NewDestination() => new("synthetic-destination", 20m);

    private static int PrintUsage()
    {
        Console.WriteLine("Usage: dotnet run -- [--demo | --initial | --independent | --fixed]");
        return 2;
    }
}

internal enum TransferStatus
{
    Completed,
    Replayed,
    Rejected,
}

internal sealed record TransferResult(TransferStatus Status, Account Source, Account Destination);

internal sealed class Account(string id, decimal balance)
{
    private readonly HashSet<string> _processedRequests = [];

    public string Id { get; } = id;
    public decimal Balance { get; private set; } = balance;

    public bool HasProcessed(string requestId) => _processedRequests.Contains(requestId);
    public void RecordRequest(string requestId) => _processedRequests.Add(requestId);
    public void Debit(decimal amount) => Balance -= amount;
    public void Credit(decimal amount) => Balance += amount;
}

internal static class TransferService
{
    public static TransferResult TransferFlawed(
        Account source,
        Account destination,
        decimal amount,
        string requestId)
    {
        source.Debit(amount);
        return new TransferResult(TransferStatus.Completed, source, destination);
    }

    public static TransferResult TransferCorrected(
        Account source,
        Account destination,
        decimal amount,
        string requestId)
    {
        if (amount <= 0m || source == destination || source.Balance < amount)
            return new TransferResult(TransferStatus.Rejected, source, destination);
        if (source.HasProcessed(requestId))
            return new TransferResult(TransferStatus.Replayed, source, destination);

        source.Debit(amount);
        destination.Credit(amount);
        source.RecordRequest(requestId);
        return new TransferResult(TransferStatus.Completed, source, destination);
    }
}

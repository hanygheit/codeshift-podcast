# EP009 Synthetic Money-Transfer Demo

This dependency-free .NET console project illustrates one narrow test gap. It uses synthetic
in-memory balances only; it does not connect to a bank, payment processor, database, network or
production service. The deliberately flawed method is named `TransferFlawed` and exists only in
this educational project.

## Requirements used by the demo

For a valid one-time transfer request, the source is debited, the destination is credited by the
same amount, and the total of the two balances is unchanged. A repeated request ID must not apply
the transfer twice. A non-positive amount or insufficient source balance is rejected without
changing either balance.

The demo intentionally does **not** define a transaction limit, bank policy, currency conversion,
durable storage, distributed atomicity, locking, reconciliation, authentication, authorization,
audit retention or production failure semantics. Those are business, architecture, security and
operations decisions—not assumptions to fill in during a demo.

## Run

Install the .NET 11 SDK, then from the repository root run:

```sh
dotnet run --project public/ep009/demo/MoneyTransfer.Demo.csproj --artifacts-path .artifacts/ep009-demo -- --demo
```

Expected output behavior:

1. The narrow generated-style checks pass against `TransferFlawed`: it returns `Completed` and
   debits the source.
2. The independent requirement-led invariant reports an **expected failure** because the
   destination was not credited. The demo runner handles that expected failure and continues.
3. The same invariant passes against `TransferCorrected`; duplicate-request and rejection cases
   pass as well.
4. The overall `--demo` command exits zero only when the initial tests pass, the flaw is detected
   and the corrected checks pass.

Individual modes:

```sh
dotnet run --project public/ep009/demo/MoneyTransfer.Demo.csproj --artifacts-path .artifacts/ep009-demo -- --initial
dotnet run --project public/ep009/demo/MoneyTransfer.Demo.csproj --artifacts-path .artifacts/ep009-demo -- --independent
dotnet run --project public/ep009/demo/MoneyTransfer.Demo.csproj --artifacts-path .artifacts/ep009-demo -- --fixed
```

`--independent` intentionally exits non-zero when its assertion catches the defect. `--initial` and
`--fixed` should pass.

## Discussion

- Which requirement did the initial checks fail to assert?
- If implementation and tests came from one agent and the same ambiguous story, what assumptions
  could both share?
- What evidence should a second tester receive before reading implementation?
- Which rules need an owner before adding limits, retries or concurrency behavior?
- What extra design is required to make a debit and credit atomic under partial failure?
- Which test level and operational controls would be appropriate for a real system?

## Learnings and limits

- Passing tests show only that the asserted examples passed.
- Code coverage would not reveal the omitted destination-credit assertion.
- Independent checks start from a business invariant, but a reviewer still needs to verify that
  invariant with the business owner.
- The corrected in-memory sample is not a production ledger; it does not prove transaction safety
  across threads, processes, networks or durable storage.
- No intentional defect is added to CodeShift application code.

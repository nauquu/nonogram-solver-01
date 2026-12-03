# Nonogram Solver

Zero-Cov monotone Order-CNF encoding solved by a Glucose-style CDCL SAT
solver (LBD-guided EMA restarts, periodic rephasing, dynamic VSIDS decay,
tiered learnt-clause reduction) with a direct litVal table, dynamic LBD
promotion and a seeded escape valve. All budgets are counted in
conflicts, never wall-clock time, so runs are deterministic.

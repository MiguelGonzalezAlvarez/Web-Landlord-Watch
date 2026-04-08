# Contributing to Landlord Watch

Thank you for your interest in contributing to Landlord Watch!

## Development Setup

1. **Fork the repository** on GitHub
2. **Clone your fork**:
   ```bash
   git clone https://github.com/your-username/landlord-watch.git
   cd landlord-watch
   ```
3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/original-owner/landlord-watch.git
   ```
4. **Install dependencies**:
   ```bash
   npm install
   ```
5. **Set up environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your local database URL
   ```
6. **Set up database**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

## Development Workflow

### 1. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

### 2. Make Changes

- Write your code following the existing style
- Add or update tests as needed
- Document public APIs with JSDoc comments

### 3. Run Checks

```bash
# Run linter
npm run lint

# Run TypeScript check
npx tsc --noEmit

# Run tests
npm test

# Build production bundle
npm run build
```

### 4. Commit Changes

Follow conventional commit format:

```
type(scope): description

Types:
- feat: New feature
- fix: Bug fix
- docs: Documentation changes
- style: Code style (formatting, no logic change)
- refactor: Code refactoring
- test: Test changes
- chore: Build/tooling changes

Examples:
- feat(auth): Add password reset functionality
- fix(map): Correct coordinate offset in Spain
- docs(api): Update endpoint documentation
```

### 5. Push and Create PR

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## Code Style

### TypeScript

- Use explicit types for function parameters and return values
- Avoid `any` type - use `unknown` when type is unclear
- Prefer interfaces for object shapes
- Use type inference for local variables

### React Components

- Use functional components with hooks
- Extract reusable logic into custom hooks
- Co-locate component styles when possible
- Use `use client` directive only when needed

### CSS/Tailwind

- Use Tailwind utility classes
- Extract repeated patterns into components
- Maintain responsive design

## Testing Guidelines

### Unit Tests

- Test utility functions
- Test Zod validation schemas
- Test custom hooks (with React Testing Library)

### Integration Tests

- Test API routes
- Test database operations
- Use test database or mocks

### E2E Tests (Playwright)

- Test critical user flows
- Test authentication flows
- Test protected route access
- Use Page Object Models for maintainability

## Pull Request Checklist

- [ ] Code follows project style guidelines
- [ ] Tests pass locally
- [ ] Lint passes (`npm run lint`)
- [ ] TypeScript compiles (`npx tsc --noEmit`)
- [ ] Build succeeds (`npm run build`)
- [ ] New tests added for new features
- [ ] Documentation updated if needed

## Commit Message Guidelines

Write clear, concise commit messages:

```
feat(map): Add fund ownership layer toggle

Add ability to show/hide investment fund owned properties
on the map. Users can now filter by ownership type to
identify high-risk areas.

Closes #123
```

## Reporting Issues

When reporting issues, include:

1. **Bug description**: Clear description of the problem
2. **Steps to reproduce**: How to trigger the bug
3. **Expected behavior**: What should happen
4. **Actual behavior**: What actually happens
5. **Environment**: Browser, OS, Node version
6. **Screenshots**: If UI-related

## Questions?

Feel free to open an issue for questions or discussion.

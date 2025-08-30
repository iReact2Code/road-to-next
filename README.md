## Edu Meeting Scheduler

This is a modern [Next.js](https://nextjs.org) app for scheduling educational meetings, featuring:

- Role-based authentication and route protection
- Toast notifications for user feedback
- Logout dialog for secure sign-out
- Centralized types and improved code quality
- Responsive UI with shadcn/ui and Tailwind CSS
- Automated testing with Jest and React Testing Library


## Getting Started

1. **Install dependencies:**
	```bash
	npm install
	```

2. **Run the development server:**
	```bash
	npm run dev
	```

3. **Open the app:**
	Visit [http://localhost:3000](http://localhost:3000) in your browser.

4. **Login:**
	The root page is the login screen. Authenticate to access role-based features.

5. **Testing:**
	Run all tests with:
	```bash
	npm test
	```

You can start editing the app by modifying files in `src/app/`. The page auto-updates as you edit the code.


## Features

- **Authentication & Role-Based Access**: Secure login system with role-based routing for students and teachers. Middleware ensures only authorized users access protected routes.
- **Meeting Booking**: Students can view teacher availability and book meetings within their quota.
- **Availability Management**: Teachers can set and block available times, with instant feedback and validation.
- **Quota Indicator**: Students see their remaining booking quota for the period.
- **Toast Notifications**: User actions and errors are communicated via modern toast notifications for better UX.
- **Logout Dialog**: Secure, user-friendly logout confirmation dialog.
- **Responsive UI**: Built with shadcn/ui and Tailwind CSS for a clean, mobile-friendly interface.
- **Centralized Types & State**: TypeScript and Zustand for maintainable, scalable state and type management.
- **Automated Testing**: Jest and React Testing Library for robust unit and integration tests.
- **Extensible Structure**: Modular codebase ready for new features, such as admin roles or calendar integrations.


## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [Jest Documentation](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

## Deployment

Deploy easily on [Vercel](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

See [Next.js deployment docs](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Deployment on Netlify

You can deploy this Next.js app on Netlify with the following steps:

1. **Sign up or log in to Netlify:**
   - Go to [Netlify](https://netlify.com/) and sign in with your GitHub, GitLab, or Bitbucket account.

2. **Import your project:**
   - Click "Add new site" > "Import an existing project" and select your repository.
   - Netlify will auto-detect Next.js and suggest build settings.

3. **Set build settings:**
   - **Build command:** `npm run build`
   - **Publish directory:** `out` (for static export) or `.next` (for SSR/ISR)
   - For SSR/ISR, enable Netlify's Next.js Runtime (auto-enabled for most Next.js repos).

4. **Set environment variables (if needed):**
   - In Site Settings > Environment Variables, add any required variables (e.g., API endpoints, secrets).

5. **Deploy:**
   - Click "Deploy site". Netlify will build and deploy your app automatically.

6. **Testing before deployment:**
   - Run all tests locally with:
     ```bash
     npm test
     ```
   - Ensure your app builds and runs locally:
     ```bash
     npm run build
     npm start
     ```

7. **Learn more:**
   - See [Netlify Next.js docs](https://docs.netlify.com/frameworks/nextjs/) for advanced options and SSR support.

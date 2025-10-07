import Link from "next/link";

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
      <div className="max-w-md w-full space-y-8 text-center">
        <div className="bg-white py-12 px-8 shadow-2xl rounded-xl border border-gray-100">
          <div className="mx-auto h-16 w-16 bg-indigo-600 rounded-full flex items-center justify-center mb-6">
            <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to Task Admin Panel
          </h1>
          
          <p className="text-lg text-gray-600 mb-8">
            Manage your tasks efficiently with our professional admin panel
          </p>
          
          <div className="space-y-4">
            <Link
              href="/auth/login"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 transform hover:scale-105 active:scale-95 inline-block"
            >
              Sign In
            </Link>
            
            <Link
              href="/auth/signup"
              className="w-full bg-white hover:bg-gray-50 text-indigo-600 font-medium py-3 px-6 rounded-lg border-2 border-indigo-600 transition-colors duration-200 transform hover:scale-105 active:scale-95 inline-block"
            >
              Create Account
            </Link>
          </div>
          
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Professional task management made simple
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

import leftSideImage from "@/assets/left-side-image.svg";
import logo from "@/assets/logo.svg";
import { SignUpForm } from "@/components/SignUpForm";

const Index = () => {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="flex w-full min-h-[100vh] items-stretch">
        {/* Left side - Large image */}
        <div className="hidden lg:flex w-1/2 p-6">
          <img
            src={leftSideImage}
            alt="Adura AI community"
            className="w-full h-full object-cover rounded-3xl"
          />
        </div>

        {/* Right side - Sign up form */}
        <div className="flex w-full lg:w-1/2 flex-col items-center justify-center px-8 py-8">
          <img src={logo} alt="Adura AI Logo" className="w-16 h-16 mb-4" />
          <h1 className="text-4xl font-bold text-foreground">Welcome to</h1>
          <h2 className="text-4xl font-bold mb-6 bg-gradient-to-r from-gray-400 to-gray-200 bg-clip-text text-transparent">Adura AI</h2>

          <SignUpForm />
        </div>
      </div>
    </div>
  );
};

export default Index;

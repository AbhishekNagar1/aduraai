import leftSideImage from "@/assets/left-side-image.png";
import logo from "@/assets/logo.png";
import { SignUpForm } from "@/components/SignUpForm";

const Index = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="flex w-full max-w-[1200px] gap-8 items-stretch">
        {/* Left side - Large image */}
        <div className="hidden lg:flex flex-1 items-center justify-center">
          <img
            src={leftSideImage}
            alt="Adura AI community"
            className="w-full h-full max-h-[850px] object-contain rounded-3xl"
          />
        </div>

        {/* Right side - Sign up form */}
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
          <img src={logo} alt="Adura AI Logo" className="w-16 h-16 mb-4" />
          <h1 className="text-4xl font-bold text-foreground">Welcome to</h1>
          <h2 className="text-4xl font-bold text-accent mb-6">Adura AI</h2>

          <SignUpForm />
        </div>
      </div>
    </div>
  );
};

export default Index;

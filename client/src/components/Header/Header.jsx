import SearchBar from "../SearchBar/SearchBar";
import ThemeToggle from "./ThemeToggle";
import Notifications from "./Notifications";
import ProfileMenu from "./ProfileMenu";

const Header = () => {
  return (
    <header className="header-bg theme-transition h-16 px-6 flex items-center justify-between">
      {/* Left side - Search Bar */}
      <div className="flex-1 max-w-lg">
        <SearchBar placeholder="Search..." />
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center space-x-4">
        <ThemeToggle />
        <Notifications />
        <ProfileMenu />
      </div>
    </header>
  );
};

export default Header;

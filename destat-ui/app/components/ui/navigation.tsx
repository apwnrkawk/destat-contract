import { Link } from "react-router";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./navigation-menu";
import WalletButton from "../wallet-button";

//--navigation
//  --dashboard
//  --survey
//      --all survey
//      --create survey
//  --archive
//      --finished surveys
//  --profile   
//      --my survey
//      --my responses

//- wallet connector kits
//    -rainbowkit
//    -appkit
//    -rabbykit
//    -..

export default function Navigation() {
  return (
    <nav className="fixed top-0 right-0 left-0">
      <div className="flex w-screen items-center justify-between py-5 px-5">
        <Link to="/" className="text-lg font-bold">DESTAT</Link>

      <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink>Dashboard</NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Survey</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid gap-2 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
  <li className="row-span-2 h-[150px]">
    <NavigationMenuLink asChild>
      <a
        className="flex h-full w-full select-none flex-col justify-center rounded-md bg-gradient-to-b from-muted/50 to-muted no-underline outline-none focus:shadow-md"
        href="/"
      >
        <div className="text-lg font-medium">
          Survey
        </div>
        <p className="text-sm leading-tight text-muted-foreground">
          Easily collect reliable and trustworthy survey results from your participants
        </p>
      </a>
    </NavigationMenuLink>
      </li>
    <li>
      <NavigationMenuLink asChild>
        <Link to="/survey/all">
          <div className="flex flex-col gap-1 text-sm">
            <div className="leading-none font-medium">All surveys</div>
            <div className="line-clamp-2 text-muted-foreground">Explore all existing ones and join the survey to get the reward.</div>
          </div>
        </Link>
      </NavigationMenuLink>
      </li>
    <li>
      <NavigationMenuLink asChild>
        <Link to="/survey/create">
          <div className="flex flex-col gap-1 text-sm">
            <div className="leading-none font-medium">Create survey</div>
            <div className="line-clamp-2 text-muted-foreground">Distribute rewards as you wish to obtain reliable results.</div>
          </div>
        </Link>
      </NavigationMenuLink>
    </li>
  </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Archive</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid gap-2 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
  <li className="row-span-2 h-[150px]">
    <NavigationMenuLink asChild>
      <a
        className="flex h-full w-full select-none flex-col justify-center rounded-md bg-gradient-to-b from-muted/50 to-muted no-underline outline-none focus:shadow-md"
        href="/"
      >
        <div className="text-lg font-medium">
          Archive
        </div>
        <p className="text-sm leading-tight text-muted-foreground">
          Access finished or past surveys for reference.
        </p>
      </a>
    </NavigationMenuLink>
      </li>
    <li>
      <NavigationMenuLink asChild>
        <Link to="/archive/finish">
          <div className="flex flex-col gap-1 text-sm">
            <div className="leading-none font-medium">Finished surveys</div>
            <div className="line-clamp-2 text-muted-foreground">Browse the top trending surveys from previous periods.</div>
          </div>
        </Link>
      </NavigationMenuLink>
      </li>
  </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Profile</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid gap-2 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
  <li className="row-span-2 h-[150px]">
    <NavigationMenuLink asChild>
      <a
        className="flex h-full w-full select-none flex-col justify-center rounded-md bg-gradient-to-b from-muted/50 to-muted no-underline outline-none focus:shadow-md"
        href="/"
      >
        <div className="text-lg font-medium">
          Profile
        </div>
        <p className="text-sm leading-tight text-muted-foreground">
          Manage your surveys, track responses, and update your information.
        </p>
      </a>
    </NavigationMenuLink>
      </li>
    <li>
      <NavigationMenuLink asChild>
        <Link to="/profile/survey">
          <div className="flex flex-col gap-1 text-sm">
            <div className="leading-none font-medium">My surveys</div>
            <div className="line-clamp-2 text-muted-foreground">Browse the surveys you have published.</div>
          </div>
        </Link>
      </NavigationMenuLink></li>
    <li>
      <NavigationMenuLink asChild>
        <Link to="/profile/response">
          <div className="flex flex-col gap-1 text-sm">
            <div className="leading-none font-medium">My responses</div>
            <div className="line-clamp-2 text-muted-foreground">Browse the responses you have published.</div>
          </div>
        </Link>
      </NavigationMenuLink>
     </li>
  </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
       <WalletButton />
     </div>
    </nav>
  );
}
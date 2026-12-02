import { Link as RouterLink } from "react-router-dom";
import { Footer, Link } from "../../index";

export function AppFooter() {
  return (
    <Footer layout="centered" position="natural">
      <Link asChild color="inherit"><RouterLink to="/">Overview</RouterLink></Link>
      <Link asChild color="inherit"><RouterLink to="/creative-components">Creative</RouterLink></Link>
      <Link asChild color="inherit"><RouterLink to="/form-components">Forms</RouterLink></Link>
    </Footer>
  );
}

import { useNavigate } from "react-router-dom";
import { Button } from "../../components/common/Button";
import { StatusScreen } from "../../components/common/StatusScreen";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <StatusScreen
      code="404"
      title="Page not found"
      message="The page you are looking for doesn't exist or was moved."
    >
      <Button onClick={() => navigate("/")}>Go home</Button>
    </StatusScreen>
  );
}

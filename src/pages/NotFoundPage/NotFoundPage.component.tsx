import { BackToScheduleLinkComponent } from "../../components/BackToScheduleLink";
import { Heading, Page } from "./NotFoundPage.styled";

export const NotFoundPage = () => (
    <Page>
        <Heading>Page not found</Heading>
        <BackToScheduleLinkComponent fallbackSearch="" variant="simple" />
    </Page>
);

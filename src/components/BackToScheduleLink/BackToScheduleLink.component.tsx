import { useLocation } from "react-router-dom";
import { TfiBackLeft } from "react-icons/tfi";

import { ButtonLinkComponent } from "../Button";
import { getScheduleLinkProps } from "../../utils/navigation.utils";
import {
    BackArrow,
    BackButtonContent,
    CenteredBackLinkRegion,
    SimpleBackLink,
} from "./BackToScheduleLink.styled";

type BackToScheduleLinkVariant = "standard" | "simple";

interface BackToScheduleLinkProps {
    fallbackSearch: string;
    variant?: BackToScheduleLinkVariant;
    className?: string;
}

export const BackToScheduleLinkComponent = ({
    fallbackSearch,
    variant = "standard",
    className,
}: BackToScheduleLinkProps) => {
    const location = useLocation();
    const linkProps = getScheduleLinkProps(location.state, location.search, fallbackSearch);

    if (variant === "simple") {
        return (
            <CenteredBackLinkRegion aria-label="Schedule navigation">
                <SimpleBackLink className={className} {...linkProps}>
                    <BackArrow aria-hidden="true">
                        <TfiBackLeft aria-hidden="true" focusable="false" />
                    </BackArrow>
                    Go to schedule
                </SimpleBackLink>
            </CenteredBackLinkRegion>
        );
    }

    return (
        <ButtonLinkComponent
            className={className}
            {...linkProps}
            variant="primary"
            size="l"
        >
            <BackButtonContent>
                <BackArrow $button aria-hidden="true">
                    <TfiBackLeft aria-hidden="true" focusable="false" />
                </BackArrow>
                Back to schedule
            </BackButtonContent>
        </ButtonLinkComponent>
    );
};

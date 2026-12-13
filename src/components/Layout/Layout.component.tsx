import { useEffect, useState } from "react";
import type { FC, PropsWithChildren } from "react";
import { formatInTimeZone } from "date-fns-tz";

import {
    CON_END,
    CON_ID,
    CON_NAME,
    CON_START,
    CON_THEME,
    CON_TIME_ZONE,
} from "../../configuration";
import { FeedState } from "../../schedule.types";
import {
    formatCountdown,
    getConventionDateBoundary,
    getFeedState,
} from "../../utils/dateTime.utils";
import { FloatingActionsProvider, ScrollToTopCornerComponent } from "../ScrollToTopCorner";
import {
    Brand,
    BrandLogo,
    BrandMark,
    BrandName,
    BrandText,
    BrandTitle,
    Header,
    HeaderColumn,
    HeaderColumnLabel,
    HeaderInner,
    HeaderMeta,
    HeaderMetaDivider,
    HeaderStatus,
    Main,
    Shell,
    StatusDot,
} from "./Layout.styled";

export const LayoutComponent: FC<PropsWithChildren> = ({ children }) => {
    const [currentTime, setCurrentTime] = useState(() => new Date());

    const feedState: FeedState = getFeedState(currentTime, CON_START, CON_END);

    useEffect(() => {
        const intervalId = window.setInterval(() => setCurrentTime(new Date()), 1000);

        return () => window.clearInterval(intervalId);
    }, []);

    return (
        <FloatingActionsProvider>
            <Shell>
                <Header>
                    <HeaderInner>
                        <Brand>
                            <BrandMark>
                                <BrandLogo
                                    src={`${import.meta.env.BASE_URL}assets/header-logo.webp`}
                                    alt="Logo"
                                />
                            </BrandMark>
                            <BrandText>
                                <BrandTitle>
                                    {CON_NAME} <span>Schedule</span>
                                </BrandTitle>
                                <BrandName>
                                    <span>{CON_ID}:</span> {CON_THEME}
                                </BrandName>
                            </BrandText>
                        </Brand>
                        <HeaderMeta>
                            <HeaderStatus $state={feedState}>
                                <StatusDot aria-hidden="true" $state={feedState} />
                                <HeaderColumn>
                                    <HeaderColumnLabel>
                                        {feedState === FeedState.Countdown ? "Starts in" : "Status"}
                                    </HeaderColumnLabel>
                                    {feedState === FeedState.Countdown
                                        ? formatCountdown(
                                              getConventionDateBoundary(CON_START),
                                              currentTime
                                          )
                                        : feedState}
                                </HeaderColumn>
                            </HeaderStatus>
                            <HeaderMetaDivider aria-hidden="true">/</HeaderMetaDivider>
                            <HeaderColumn>
                                <HeaderColumnLabel>Local time</HeaderColumnLabel>
                                <span>
                                    {formatInTimeZone(currentTime, CON_TIME_ZONE, "HH:mm:ss")}
                                </span>
                            </HeaderColumn>
                        </HeaderMeta>
                    </HeaderInner>
                </Header>
                <Main>{children}</Main>
                <ScrollToTopCornerComponent />
            </Shell>
        </FloatingActionsProvider>
    );
};

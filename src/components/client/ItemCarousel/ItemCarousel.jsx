import React, { useState, useEffect } from 'react';
import { Row, Button } from 'antd';
import { RightOutlined, LeftOutlined } from '@ant-design/icons';
import CardItem from './CardItem';
import debounce from 'lodash.debounce'; // Import debounce

function ItemCarousel({ data, title }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [displayedData, setDisplayedData] = useState([]);
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);
    const [isPaused, setIsPaused] = useState(false);

    // Handle window resize with debounce
    useEffect(() => {
        const handleResize = debounce(() => {
            setWindowWidth(window.innerWidth);
        }, 200); // Adjust debounce time (in ms)

        window.addEventListener("resize", handleResize);
        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    // Determine number of items to display based on window width
    const getNumOfDisplayedItems = () => {
        if (windowWidth < 740) {
            return 2;
        } else if (windowWidth >= 740 && windowWidth < 1024) {
            return 4;
        } else {
            return 6;
        }
    };

    // Update displayed data when currentIndex or data changes
    useEffect(() => {
        if (data.length !== 0) {
            const numOfDisplayedItems = getNumOfDisplayedItems();
            const newDisplayedData = Array.from({ length: numOfDisplayedItems }, (_, i) => {
                return data[(currentIndex + i) % data.length];
            });
            setDisplayedData(newDisplayedData);
        }
    }, [currentIndex, data, windowWidth]); // Add windowWidth as a dependency

    // Automatically move the carousel
    useEffect(() => {
        const interval = setInterval(() => {
            if (!isPaused) {
                setCurrentIndex((prevIndex) => (prevIndex + 1) % data.length);
            }
        }, 4000);
        return () => clearInterval(interval);
    }, [data.length, isPaused]);

    // Handle prev and next button clicks
    const handlePrevClick = () => {
        setCurrentIndex((prevIndex) => (prevIndex - 1 + data.length) % data.length);
        setIsPaused(true);
    };

    const handleNextClick = () => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % data.length);
        setIsPaused(true);
    };

    return (
        <>
            <div style={{ position: 'relative', overflowX: 'hidden', overflowY: 'hidden' }}>
                <h1 style={{ color: 'white', margin: '10px', fontSize: '1.5em' }}>{title}</h1>
                <Row gutter={[16, 16]} style={{ margin: '0', position: 'relative' }}>
                    {displayedData.map((element, index) => (
                        <CardItem
                            key={element.id || index}  // Use unique ID or index if no ID is provided
                            element={element}
                            index={index}
                            setIsPaused={setIsPaused}
                        />
                    ))}
                    <Button
                        type="primary"
                        icon={<LeftOutlined />}
                        onClick={handlePrevClick}
                        style={{
                            position: 'absolute',
                            top: '50%',
                            height: '100%',
                            left: 0,
                            transform: 'translateY(-50%)',
                            background: "rgba(20, 20, 20, 0.5)",
                            zIndex: 2
                        }}
                    />
                    <Button
                        type="primary"
                        icon={<RightOutlined />}
                        onClick={handleNextClick}
                        style={{
                            position: 'absolute',
                            height: '100%',
                            top: '50%',
                            right: 0,
                            transform: 'translateY(-50%)',
                            background: "rgba(20, 20, 20, 0.5)",
                            zIndex: 2
                        }}
                    />
                </Row>
            </div>
        </>
    );
}

export default ItemCarousel;

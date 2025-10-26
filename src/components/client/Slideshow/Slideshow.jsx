import { Carousel, Image, Button, message } from 'antd';
import { CaretRightOutlined, VideoCameraAddOutlined } from "@ant-design/icons";
import React, { useContext, useState, useEffect, useMemo } from 'react';
import { ContextMovies } from '../../../context/MoviesContext';
import { checkMovie, handleClick } from "../../../utils/ContantsFunctions";
import { CustomerLoginContext } from '../../../context/CustomerLoginContext';
import { ContextPlans } from '../../../context/PlansContext';
import { useNavigate } from "react-router-dom";
import './Slideshow.scss';

function Slideshow(props) {
    const movies = useContext(ContextMovies);
    const { isLoggedIn } = useContext(CustomerLoginContext);
    const plans = useContext(ContextPlans);
    const [movieStatuses, setMovieStatuses] = useState({});
    const navigate = useNavigate();

    // Memoize the latest movies to avoid recalculating on every render
    const latestMovies = useMemo(() => {
        return movies
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 4);
    }, [movies]);

    useEffect(() => {
        // Fetch movie status labels asynchronously with Promise.all for better performance
        const fetchStatuses = async () => {
            const statusPromises = latestMovies.map(movie =>
                checkMovie(movie, isLoggedIn, plans).then(status => ({ id: movie.id, status }))
            );

            const statusesArray = await Promise.all(statusPromises);
            const statuses = statusesArray.reduce((acc, { id, status }) => {
                acc[id] = status;
                return acc;
            }, {});
            setMovieStatuses(statuses);
        };

        if (latestMovies.length > 0) {
            fetchStatuses();
        }
    }, [latestMovies, isLoggedIn, plans]);

    return (
        <div className='carousel'>
            <Carousel autoplay>
                {
                    latestMovies.map((movie, index) => (
                        <div className='slide' key={index}>
                            <Image
                                src={movie.imgUrl}
                                alt="Movie Image"
                                loading="lazy"
                            />
                            <div className="content">
                                <div className='title'>
                                    <h3 data-shadow-text={movie.nameMovie}>{movie.nameMovie}</h3>
                                </div>
                                <div className="btn">
                                    <Button
                                        shape="round"
                                        onClick={() => handleClick(movie, isLoggedIn, plans, navigate)}
                                        icon={movieStatuses[movie.id]?.icon} // Hiển thị icon nếu có
                                    >
                                        {movieStatuses[movie.id]?.text || "Loading..."}  {/* Hiển thị văn bản */}
                                    </Button>
                                    <Button className='btn-like' type="primary" shape="round" icon={<VideoCameraAddOutlined />}>
                                        Thêm vào danh sách
                                    </Button>
                                </div>
                                <p>{movie.describe}</p>
                            </div>
                        </div>
                    ))
                }
            </Carousel>
        </div>
    );
}

export default Slideshow;

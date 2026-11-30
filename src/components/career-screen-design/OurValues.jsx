import React from 'react';
import Card from './Card.jsx';

const OurValues = ({ data }) => {
    return (
        <div className="w-full overflow-visible py-10 px-6">
            <div className="flex card-stacker mx-auto max-w-7xl justify-center items-start" style={{ gap: '1rem' }}>
                {data.map((eachData, index) => (
                    <Card
                        key={index}
                        title={eachData.title}
                        subtitle={eachData.subtitle}
                        backgroundColors={eachData.backgroundColors}
                        image={eachData.image}
                        className={index !== 0 ?  '-ml-32 shadow-[-5px_5px_10px_rgba(0,0,0,0.1)]' : ''}
                    />
                ))}
            </div>
        </div>
    );
};

export default OurValues;

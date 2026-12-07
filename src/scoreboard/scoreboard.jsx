import React from 'react';
import './scoreboard.css';

export function Scoreboard() {
  return (
    <main className="scoreboard-page">
      <table className="scores">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Name</th>
            <th>Wins</th>
            <th>Losses</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>Magnus Carlsen</td>
            <td>42</td>
            <td>3</td>
          </tr>
          <tr>
            <td>2</td>
            <td>Alice Johnson</td>
            <td>37</td>
            <td>8</td>
          </tr>
          <tr>
            <td>3</td>
            <td>Bob Smith</td>
            <td>29</td>
            <td>12</td>
          </tr>
          <tr>
            <td>4</td>
            <td>Carla Diaz</td>
            <td>25</td>
            <td>15</td>
          </tr>
          <tr>
            <td>5</td>
            <td>David Lee</td>
            <td>18</td>
            <td>20</td>
          </tr>
        </tbody>
      </table>
    </main>
  );
}
